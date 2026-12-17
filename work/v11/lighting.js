// Light maps generated once on the GPU, then composited in the Canvas 2D scene.
// A vector fallback keeps the same lighting hierarchy on devices without WebGL.
const SceneLight = (() => {
  const size = 192
  const stamps = new Map()
  const fallback = {
    amber: ['#f0ad638a', '#d9783400'],
    mist: ['#a4c3d444', '#a4c3d400'],
    shadow: ['#0c101e72', '#0c101e00']
  }
  function compile(gl, type, code) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader)
      return null
    }
    return shader
  }
  function generate() {
    const source = canvas(size, size)
    const gl = source.getContext('webgl', {
      alpha:true, antialias:false, preserveDrawingBuffer:true, premultipliedAlpha:false
    })
    if (!gl) return
    const vertex = compile(gl, gl.VERTEX_SHADER,
      'attribute vec2 p; varying vec2 uv; void main(){ uv=p; gl_Position=vec4(p,0.,1.); }')
    const pixel = compile(gl, gl.FRAGMENT_SHADER, `
      precision mediump float;
      varying vec2 uv;
      uniform int mode;
      void main() {
        vec2 p = uv;
        float radius = length(p);
        float falloff = 1.0 - smoothstep(.02, 1.0, radius);
        if (mode == 0) {
          vec3 honey = mix(vec3(.86,.36,.19),vec3(1.0,.75,.44),falloff);
          gl_FragColor = vec4(honey, falloff * (.24 + .31 * falloff));
        } else if (mode == 1) {
          // Three broad transmission bands through breaks in the canopy.
          float beam = 0.0;
          for(int i=0;i<3;i++){
            float lane = float(i) * .29 - .29;
            float s = abs(p.x - lane + p.y * .38);
            beam += 1.0 - smoothstep(.018,.112,s);
          }
          gl_FragColor = vec4(.67,.80,.88, beam * falloff * .29);
        } else {
          gl_FragColor = vec4(.055,.066,.105, falloff * falloff * .51);
        }
      }`)
    if (!vertex || !pixel) return
    const program = gl.createProgram()
    gl.attachShader(program, vertex)
    gl.attachShader(program, pixel)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW)
    const pos = gl.getAttribLocation(program,'p')
    const mode = gl.getUniformLocation(program,'mode')
    gl.enableVertexAttribArray(pos)
    gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
    gl.viewport(0,0,size,size)
    Object.keys(fallback).forEach((name, pass) => {
      gl.uniform1i(mode,pass)
      gl.drawArrays(gl.TRIANGLES,0,3)
      const stamp = canvas(size,size)
      stamp.getContext('2d').drawImage(source,0,0)
      stamps.set(name,stamp)
    })
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
    gl.deleteShader(vertex)
    gl.deleteShader(pixel)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
  let initialized = false
  function get(name) {
    if (!initialized) {
      initialized = true
      try { generate() } catch {}
    }
    if (!stamps.has(name)) {
      const stamp = canvas(size,size), g = stamp.getContext('2d')
      const gradient = g.createRadialGradient(size/2,size/2,1,size/2,size/2,size/2)
      gradient.addColorStop(0,fallback[name][0])
      gradient.addColorStop(1,fallback[name][1])
      g.fillStyle = gradient
      g.fillRect(0,0,size,size)
      stamps.set(name,stamp)
    }
    return stamps.get(name)
  }
  function stamp(c,name,x,y,rx,ry) {
    c.drawImage(get(name),x-rx,y-ry,rx*2,ry*2)
  }
  function ground(c,objects) {
    c.save()
    c.globalAlpha = .48
    for (const o of objects) {
      if (!inView(o,62)) continue
      if (o.type === 'barrel') stamp(c,'shadow',o.x+5,o.y+3,16,8)
      else if (['stump','rock'].includes(o.type)) stamp(c,'shadow',o.x+5,o.y+3,21,11)
      else if (treeTypes.includes(o.type)) stamp(c,'shadow',o.x+15,o.y+13,49,23)
    }
    c.restore()
  }
  return {stamp,ground}
})()
