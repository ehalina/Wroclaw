import { RedFormat, UnsignedShortType } from './vendor/three/three.module.js';

export function frameStats(intervals) {
  const sorted = [...intervals].sort((a, b) => a - b);
  const n = sorted.length;
  const slow = sorted.slice(-Math.ceil(n / 100));
  return {
    frameSamples: n,
    frameP95Ms: sorted[Math.ceil(n * .95) - 1] ?? null,
    frameP99Ms: sorted[Math.ceil(n * .99) - 1] ?? null,
    fps1Low: n >= 100 ? 1000 * slow.length / slow.reduce((a, b) => a + b) : null
  };
}

// Only one outstanding query. Never wait for the GPU to finish a frame.
export function createDiagnostics(gl) {
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const intervals = [];
  let previous, start, query, active;
  let cpu = 0, cpuCount = 0, gpu = 0, gpuCount = 0;

  return {
    begin(now) {
      if (previous !== undefined && now > previous) {
        intervals.push(now - previous);
        if (intervals.length > 300) intervals.shift();
      }
      previous = now;
      active = false;
      if (ext) {
        const ready = query && gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE);
        const disjoint = gl.getParameter(ext.GPU_DISJOINT_EXT);
        if (ready && !disjoint) {
          gpu += gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6;
          gpuCount++;
        }
        if (query && (ready || disjoint)) {
          gl.deleteQuery(query);
          query = null;
        }
        if (!query && !disjoint) {
          query = gl.createQuery();
          if (query) {
            gl.beginQuery(ext.TIME_ELAPSED_EXT, query);
            active = true;
          }
        }
      }
      start = performance.now();
    },
    end() {
      cpu += performance.now() - start;
      cpuCount++;
      if (active && !gl.isContextLost()) {
        gl.endQuery(ext.TIME_ELAPSED_EXT);
      }
    },
    sample() {
      const result = {
        ...frameStats(intervals),
        cpuMs: cpuCount ? cpu / cpuCount : null,
        gpuMs: gpuCount ? gpu / gpuCount : null,
        gpuSamples: gpuCount,
        gpuTimerSupported: Boolean(ext)
      };
      cpu = cpuCount = gpu = gpuCount = 0;
      return result;
    },
    dispose() {
      if (query && !gl.isContextLost()) gl.deleteQuery(query);
    }
  };
}

// RGBA8 and depth32 on the island, R8 and depth16 for the west towers.
export function textureBytes(texture) {
  let { width, height } = texture.image;
  const stride=texture.format===RedFormat ? 1 : texture.isDepthTexture && texture.type===UnsignedShortType ? 2 : 4;
  let bytes = width * height * stride;
  while (texture.generateMipmaps && (width > 1 || height > 1)) {
    width = Math.max(1, width >> 1);
    height = Math.max(1, height >> 1);
    bytes += width * height * stride;
  }
  return bytes;
}
