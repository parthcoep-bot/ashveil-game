// ============================================================================
// AETHERIA: SHATTERED SPIRE - SHADER PROGRAM UTILITIES & COMPILATION HELPERS
// ============================================================================

/**
 * Splits a unified WebGL2 GLSL file containing #ifdef VERTEX_SHADER and #ifdef FRAGMENT_SHADER
 * into standalone vertex and fragment shader source strings with proper #version headers.
 */
export function extractShaderPasses(unifiedGlsl: string): { vertexShader: string; fragmentShader: string } {
  const versionMatch = unifiedGlsl.match(/^#version\s+\d+(\s+es)?/m);
  const versionHeader = versionMatch ? versionMatch[0] + '\n' : '#version 300 es\n';

  // Strip initial #version from unified source to avoid duplicate tokens
  const body = unifiedGlsl.replace(/^#version\s+\d+(\s+es)?\r?\n?/m, '');

  const vertexShader = `${versionHeader}#define VERTEX_SHADER 1\n${body}`;
  const fragmentShader = `${versionHeader}#define FRAGMENT_SHADER 1\n${body}`;

  return { vertexShader, fragmentShader };
}

/**
 * Compiles and links a WebGL2 Shader Program with thorough error reporting.
 */
export function createWebGLProgram(
  gl: WebGL2RenderingContext,
  vertexSource: string,
  fragmentSource: string
): WebGLProgram {
  const vs = gl.createShader(gl.VERTEX_SHADER);
  if (!vs) throw new Error('[ShaderPrograms] Failed to create vertex shader');
  gl.shaderSource(vs, vertexSource);
  gl.compileShader(vs);
  if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(vs);
    gl.deleteShader(vs);
    throw new Error(`[ShaderPrograms] Vertex Shader Compilation Failed:\n${info}`);
  }

  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  if (!fs) {
    gl.deleteShader(vs);
    throw new Error('[ShaderPrograms] Failed to create fragment shader');
  }
  gl.shaderSource(fs, fragmentSource);
  gl.compileShader(fs);
  if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(fs);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    throw new Error(`[ShaderPrograms] Fragment Shader Compilation Failed:\n${info}`);
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    throw new Error('[ShaderPrograms] Failed to create program object');
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    throw new Error(`[ShaderPrograms] Program Link Failed:\n${info}`);
  }

  return program;
}

export interface RippleData {
  x: number;
  y: number;
  birthTime: number;
  intensity: number;
}
