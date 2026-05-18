// src/shaders/raytracer.frag
#version 300 es
precision highp float;

// ============ CONSTANTS ============
#define MAX_SPHERES 64
#define MAX_BOXES 32
#define MAX_LIGHTS 16
#define MAX_BOUNCES 6
#define PI 3.14159265359
#define INFINITY 1e30
#define EPSILON 0.001

// ============ UNIFORMS ============
// Sphere data: center(3) + radius(1) + color(3) + roughness(1) + metalness(1) + emission(3) = 12 floats per sphere
uniform vec4 u_sphereData[MAX_SPHERES * 3]; // Packed as vec4 arrays
uniform int u_sphereCount;

// Box data: minCorner(3) + pad(1) + maxCorner(3) + pad(1) + color(3) + roughness(1) + metalness(1) + emission(3) = 16 floats per box
uniform vec4 u_boxData[MAX_BOXES * 4];
uniform int u_boxCount;

// Light data: position(3) + pad(1) + color(3) + intensity(1) = 8 floats per light
uniform vec4 u_lightData[MAX_LIGHTS * 2];
uniform int u_lightCount;

// Camera
uniform vec3 u_cameraPos;
uniform vec3 u_cameraDir;
uniform vec3 u_cameraUp;
uniform vec3 u_cameraRight;
uniform float u_fov;

// Environment
uniform vec3 u_skyColor;
uniform vec3 u_groundColor;

// Render settings
uniform vec2 u_resolution;
uniform int u_maxBounces;
uniform float u_time;

// Mouse
uniform vec2 u_mouseUV;
uniform int u_hoveredObjectIndex;
uniform int u_hoveredObjectType; // 0=none, 1=sphere, 2=box, 3=light

// ============ OUTPUT ============
out vec4 fragColor;

// ============ DATA STRUCTURES ============
struct Ray {
    vec3 origin;
    vec3 direction;
};

struct HitRecord {
    float t;
    vec3 point;
    vec3 normal;
    int materialType; // 0=miss, 1=sphere, 2=box
    int materialIndex;
    vec3 albedo;
    float roughness;
    float metalness;
    vec3 emission;
};

struct Material {
    vec3 albedo;
    float roughness;
    float metalness;
    vec3 emission;
};

// ============ HASH-BASED PRNG ============
uint hash(uint x) {
    x ^= x >> 16;
    x *= 0x45d9f3bu;
    x ^= x >> 16;
    x *= 0x45d9f3bu;
    x ^= x >> 16;
    return x;
}

float random(vec2 seed, int bounce) {
    uint a = uint(seed.x * 4294967296.0);
    uint b = uint(seed.y * 4294967296.0);
    uint c = uint(bounce);
    uint h = hash(a ^ hash(b) ^ hash(c));
    return float(h) / 4294967296.0;
}

vec2 random2D(vec2 seed, int bounce, int sample) {
    float r1 = random(seed + float(sample) * 0.001, bounce);
    float r2 = random(seed + float(sample) * 0.002 + 0.5, bounce);
    return vec2(r1, r2);
}

// ============ UNIFORM UNPACKING ============
void getSphereData(int index, out vec3 center, out float radius, out Material mat) {
    int offset = index * 3;
    vec4 d0 = u_sphereData[offset];
    vec4 d1 = u_sphereData[offset + 1];
    vec4 d2 = u_sphereData[offset + 2];
    
    center = d0.xyz;
    radius = d0.w;
    mat.albedo = d1.xyz;
    mat.roughness = d1.w;
    mat.metalness = d2.x;
    mat.emission = d2.yzw;
}

void getBoxData(int index, out vec3 minCorner, out vec3 maxCorner, out Material mat) {
    int offset = index * 4;
    vec4 d0 = u_boxData[offset];
    vec4 d1 = u_boxData[offset + 1];
    vec4 d2 = u_boxData[offset + 2];
    vec4 d3 = u_boxData[offset + 3];
    
    minCorner = d0.xyz;
    maxCorner = d1.xyz;
    mat.albedo = d2.xyz;
    mat.roughness = d2.w;
    mat.metalness = d3.x;
    mat.emission = d3.yzw;
}

void getLightData(int index, out vec3 position, out vec3 color, out float intensity) {
    int offset = index * 2;
    vec4 d0 = u_lightData[offset];
    vec4 d1 = u_lightData[offset + 1];
    
    position = d0.xyz;
    color = d1.xyz;
    intensity = d1.w;
}

// ============ RAY INTERSECTION ============
float raySphereIntersect(Ray ray, vec3 center, float radius, out float t1, out float t2) {
    vec3 oc = ray.origin - center;
    float a = dot(ray.direction, ray.direction);
    float b = 2.0 * dot(oc, ray.direction);
    float c = dot(oc, oc) - radius * radius;
    float discriminant = b * b - 4.0 * a * c;
    
    if (discriminant < 0.0) {
        t1 = INFINITY;
        t2 = INFINITY;
        return INFINITY;
    }
    
    float sqrtDisc = sqrt(discriminant);
    t1 = (-b - sqrtDisc) / (2.0 * a);
    t2 = (-b + sqrtDisc) / (2.0 * a);
    
    if (t1 > EPSILON) return t1;
    if (t2 > EPSILON) return t2;
    
    return INFINITY;
}

float rayBoxIntersect(Ray ray, vec3 minCorner, vec3 maxCorner) {
    vec3 invDir = 1.0 / ray.direction;
    vec3 t0 = (minCorner - ray.origin) * invDir;
    vec3 t1 = (maxCorner - ray.origin) * invDir;
    
    vec3 tmin = min(t0, t1);
    vec3 tmax = max(t0, t1);
    
    float tMin = max(max(tmin.x, tmin.y), max(tmin.x, tmin.z));
    float tMax = min(min(tmax.x, tmax.y), min(tmax.x, tmax.z));
    
    if (tMax < max(tMin, 0.0)) return INFINITY;
    
    if (tMin > EPSILON) return tMin;
    if (tMax > EPSILON) return tMax;
    
    return INFINITY;
}

// ============ SCENE TRACING ============
HitRecord traceScene(Ray ray) {
    HitRecord hit;
    hit.t = INFINITY;
    hit.materialType = 0;
    hit.materialIndex = -1;
    hit.emission = vec3(0.0);
    
    // Trace spheres
    for (int i = 0; i < MAX_SPHERES; i++) {
        if (i >= u_sphereCount) break;
        
        vec3 center;
        float radius;
        Material mat;
        getSphereData(i, center, radius, mat);
        
        float t1, t2;
        float t = raySphereIntersect(ray, center, radius, t1, t2);
        
        if (t < hit.t && t < INFINITY) {
            hit.t = t;
            hit.point = ray.origin + ray.direction * t;
            hit.normal = normalize(hit.point - center);
            hit.materialType = 1;
            hit.materialIndex = i;
            hit.albedo = mat.albedo;
            hit.roughness = mat.roughness;
            hit.metalness = mat.metalness;
            hit.emission = mat.emission;
        }
    }
    
    // Trace boxes
    for (int i = 0; i < MAX_BOXES; i++) {
        if (i >= u_boxCount) break;
        
        vec3 minCorner, maxCorner;
        Material mat;
        getBoxData(i, minCorner, maxCorner, mat);
        
        float t = rayBoxIntersect(ray, minCorner, maxCorner);
        
        if (t < hit.t && t < INFINITY) {
            hit.t = t;
            hit.point = ray.origin + ray.direction * t;
            
            // Calculate box normal
            vec3 localPoint = hit.point - (minCorner + maxCorner) * 0.5;
            vec3 halfSize = (maxCorner - minCorner) * 0.5;
            vec3 absLocal = abs(localPoint) - halfSize;
            vec3 signLocal = sign(localPoint);
            
            if (absLocal.x > absLocal.y && absLocal.x > absLocal.z) {
                hit.normal = vec3(signLocal.x, 0.0, 0.0);
            } else if (absLocal.y > absLocal.z) {
                hit.normal = vec3(0.0, signLocal.y, 0.0);
            } else {
                hit.normal = vec3(0.0, 0.0, signLocal.z);
            }
            hit.normal = normalize(hit.normal);
            
            hit.materialType = 2;
            hit.materialIndex = i;
            hit.albedo = mat.albedo;
            hit.roughness = mat.roughness;
            hit.metalness = mat.metalness;
            hit.emission = mat.emission;
        }
    }
    
    return hit;
}

// ============ BRDF FUNCTIONS ============
float ggxDistribution(vec3 N, vec3 H, float roughness) {
    float a = roughness * roughness;
    float a2 = a * a;
    float NdotH = max(dot(N, H), 0.0);
    float NdotH2 = NdotH * NdotH;
    
    float nom = a2;
    float denom = NdotH2 * (a2 - 1.0) + 1.0;
    denom = PI * denom * denom + EPSILON;
    
    return nom / denom;
}

float schlickGGX(float NdotV, float roughness) {
    float r = roughness + 1.0;
    float k = (r * r) / 8.0;
    
    float nom = NdotV;
    float denom = NdotV * (1.0 - k) + k + EPSILON;
    
    return nom / denom;
}

float geometrySmith(vec3 N, vec3 V, vec3 L, float roughness) {
    float NdotV = max(dot(N, V), 0.0);
    float NdotL = max(dot(N, L), 0.0);
    float ggx2 = schlickGGX(NdotV, roughness);
    float ggx1 = schlickGGX(NdotL, roughness);
    
    return ggx1 * ggx2;
}

vec3 fresnelSchlick(float cosTheta, vec3 F0) {
    return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

// ============ IMPORTANCE SAMPLING ============
vec3 sampleGGX(vec2 Xi, vec3 N, float roughness) {
    float a = roughness * roughness;
    
    float phi = 2.0 * PI * Xi.x;
    float cosTheta = sqrt((1.0 - Xi.y) / (1.0 + (a * a - 1.0) * Xi.y));
    float sinTheta = sqrt(1.0 - cosTheta * cosTheta);
    
    vec3 H;
    H.x = cos(phi) * sinTheta;
    H.y = sin(phi) * sinTheta;
    H.z = cosTheta;
    
    vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangentX = normalize(cross(up, N));
    vec3 tangentY = cross(N, tangentX);
    
    return normalize(tangentX * H.x + tangentY * H.y + N * H.z);
}

float ggxPDF(vec3 N, vec3 H, float roughness) {
    float a = roughness * roughness;
    float a2 = a * a;
    float NdotH = max(dot(N, H), 0.0);
    float NdotH2 = NdotH * NdotH;
    
    float nom = a2 * NdotH;
    float denom = NdotH2 * (a2 - 1.0) + 1.0;
    denom = PI * denom * denom + EPSILON;
    
    return nom / denom;
}

// ============ PATH TRACING ============
vec3 pathTrace(Ray initialRay, vec2 pixelCoord, int sampleIndex) {
    vec3 radiance = vec3(0.0);
    vec3 throughput = vec3(1.0);
    Ray ray = initialRay;
    
    for (int bounce = 0; bounce < MAX_BOUNCES; bounce++) {
        if (bounce >= u_maxBounces) break;
        
        // Check throughput for early termination
        float maxThroughput = max(max(throughput.r, throughput.g), throughput.b);
        if (maxThroughput < 0.001) break;
        
        HitRecord hit = traceScene(ray);
        
        // Sky/environment
        if (hit.materialType == 0) {
            float t = 0.5 * (ray.direction.y + 1.0);
            vec3 sky = mix(u_groundColor, u_skyColor, t);
            radiance += throughput * sky;
            break;
        }
        
        // Add emission
        if (length(hit.emission) > 0.001) {
            radiance += throughput * hit.emission;
            
            // Hover highlight
            if ((hit.materialType == 1 && hit.materialIndex == u_hoveredObjectIndex && u_hoveredObjectType == 1) ||
                (hit.materialType == 2 && hit.materialIndex == u_hoveredObjectIndex && u_hoveredObjectType == 2)) {
                radiance += throughput * vec3(0.5, 0.7, 1.0) * 0.3;
            }
            break;
        }
        
        // Calculate BRDF
        vec3 N = hit.normal;
        vec3 V = -ray.direction;
        
        // Direct lighting from lights
        for (int l = 0; l < MAX_LIGHTS; l++) {
            if (l >= u_lightCount) break;
            
            vec3 lightPos, lightColor;
            float lightIntensity;
            getLightData(l, lightPos, lightColor, lightIntensity);
            
            vec3 L = lightPos - hit.point;
            float lightDist = length(L);
            L = normalize(L);
            
            // Shadow ray
            Ray shadowRay;
            shadowRay.origin = hit.point + N * EPSILON * 2.0;
            shadowRay.direction = L;
            
            HitRecord shadowHit = traceScene(shadowRay);
            
            if (shadowHit.t > lightDist || shadowHit.materialType == 0) {
                vec3 H = normalize(V + L);
                
                vec3 F0 = mix(vec3(0.04), hit.albedo, hit.metalness);
                vec3 F = fresnelSchlick(max(dot(H, V), 0.0), F0);
                
                float D = ggxDistribution(N, H, hit.roughness);
                float G = geometrySmith(N, V, L, hit.roughness);
                
                vec3 numerator = D * G * F;
                float denominator = 4.0 * max(dot(N, V), 0.0) * max(dot(N, L), 0.0) + EPSILON;
                vec3 specular = numerator / denominator;
                
                vec3 kD = (1.0 - F) * (1.0 - hit.metalness);
                vec3 diffuse = kD * hit.albedo / PI;
                
                float NdotL = max(dot(N, L), 0.0);
                float attenuation = lightIntensity / (lightDist * lightDist + EPSILON);
                
                radiance += throughput * (diffuse + specular) * lightColor * NdotL * attenuation;
            }
        }
        
        // Indirect lighting (importance sampling)
        vec2 Xi = random2D(pixelCoord, bounce, sampleIndex);
        vec3 H = sampleGGX(Xi, N, hit.roughness);
        vec3 L = reflect(-V, H);
        
        float NdotL = dot(N, L);
        if (NdotL <= 0.0) break;
        
        // Russian roulette after 3 bounces
        if (bounce > 2) {
            float rrProb = min(max(max(throughput.r, throughput.g), throughput.b), 0.5);
            if (random(pixelCoord + float(bounce) * 0.1, sampleIndex) > rrProb) break;
            throughput /= rrProb;
        }
        
        vec3 F0 = mix(vec3(0.04), hit.albedo, hit.metalness);
        vec3 F = fresnelSchlick(max(dot(H, V), 0.0), F0);
        
        vec3 specular = (D * G * F) / (4.0 * max(dot(N, V), 0.0) * max(dot(N, L), 0.0) + EPSILON);
        vec3 kD = (1.0 - F) * (1.0 - hit.metalness);
        vec3 diffuse = kD * hit.albedo / PI;
        
        throughput *= (diffuse + specular) * NdotL;
        
        ray.origin = hit.point + N * EPSILON * 2.0;
        ray.direction = L;
    }
    
    return radiance;
}

// ============ MAIN ============
void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;
    
    // Calculate camera rays
    float aspect = u_resolution.x / u_resolution.y;
    float fovScale = tan(u_fov * 0.5 * PI / 180.0);
    
    vec3 accumulated = vec3(0.0);
    int samplesPerPixel = 4;
    
    for (int s = 0; s < 4; s++) {
        vec2 jitter = vec2(
            random(gl_FragCoord.xy + float(s) * 0.123, 0),
            random(gl_FragCoord.xy + float(s) * 0.456, 0)
        );
        
        vec2 sampleUV = (gl_FragCoord.xy + jitter) / u_resolution;
        vec2 ndc = (sampleUV * 2.0 - 1.0) * vec2(aspect, 1.0);
        ndc *= fovScale;
        
        Ray ray;
        ray.origin = u_cameraPos;
        ray.direction = normalize(u_cameraDir + ndc.x * u_cameraRight + ndc.y * u_cameraUp);
        
        vec3 color = pathTrace(ray, gl_FragCoord.xy, s);
        accumulated += color;
    }
    
    vec3 hdrColor = accumulated / float(samplesPerPixel);
    
    // Reinhard tone mapping
    vec3 mapped = hdrColor / (1.0 + hdrColor);
    
    // Gamma correction
    mapped = pow(mapped, vec3(1.0 / 2.2));
    
    // Clamp any remaining fireflies
    mapped = clamp(mapped, 0.0, 1.0);
    
    fragColor = vec4(mapped, 1.0);
}