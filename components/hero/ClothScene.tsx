'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/**
 * A sheet of fabric in cobalt light. It ripples slowly and bulges toward the
 * pointer. Falls back to nothing (the cobalt background) if WebGL is missing,
 * and renders a single still frame when the visitor prefers reduced motion.
 */
const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uPush;
  varying vec3 vPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 p = position;
    float w =
        sin(p.x * 1.4 + uTime * 0.8) * 0.20 +
        sin(p.y * 2.1 + uTime * 1.1) * 0.12 +
        sin((p.x + p.y) * 3.3 + uTime * 0.55) * 0.05 +
        sin(p.x * 6.0 - uTime * 1.7) * 0.015;
    float d = distance(p.xy, uMouse);
    w += exp(-d * d * 2.2) * 0.55 * uPush;
    p.z += w;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vPos = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uMid;
  uniform vec3 uLight;
  varying vec3 vPos;
  varying vec2 vUv;

  void main() {
    vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
    vec3 lightDir = normalize(vec3(-0.4, 0.7, 0.9));
    float diff = clamp(dot(n, lightDir), 0.0, 1.0);
    float rim = pow(1.0 - abs(n.z), 2.0);
    vec3 col = mix(uDeep, uMid, smoothstep(0.15, 0.7, diff));
    col = mix(col, uLight, smoothstep(0.72, 1.0, diff) * 0.85 + rim * 0.15);
    // fine woven texture
    float weave = sin(vUv.x * 900.0) * sin(vUv.y * 600.0);
    col += weave * 0.012;
    // soft fade at the edges so the sheet floats
    float edge = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x) *
                 smoothstep(0.0, 0.1, vUv.y) * smoothstep(1.0, 0.9, vUv.y);
    gl_FragColor = vec4(col, edge);
  }
`

export default function ClothScene({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return // no WebGL: keep the plain background
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    el.appendChild(renderer.domElement)
    renderer.domElement.style.display = 'block'

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50)
    camera.position.set(0, 0, 6.2)

    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uPush: { value: 0 },
      uDeep: { value: new THREE.Color('#0f2160') },
      uMid: { value: new THREE.Color('#2d50c8') },
      uLight: { value: new THREE.Color('#b8ccff') },
    }
    const geometry = new THREE.PlaneGeometry(7.5, 4.6, 160, 100)
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
      side: THREE.DoubleSide,
    })
    const cloth = new THREE.Mesh(geometry, material)
    cloth.rotation.set(-0.35, 0.15, -0.12)
    scene.add(cloth)

    const resize = () => {
      const { width, height } = el.getBoundingClientRect()
      if (!width || !height) return
      renderer.setSize(width, height, false)
      renderer.domElement.style.width = '100%'
      renderer.domElement.style.height = '100%'
      camera.aspect = width / height
      // keep the sheet filling the frame on tall phone screens
      camera.position.z = width / height < 1 ? 9.5 : 6.2
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    // Pointer → a point on the sheet (approximate, plenty for a soft bulge)
    const target = new THREE.Vector2(0, 0)
    let pushTarget = 0
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1
      const ny = -(((e.clientY - r.top) / r.height) * 2 - 1)
      target.set(nx * 3.6, ny * 2.3)
      pushTarget = e.clientY >= r.top && e.clientY <= r.bottom ? 1 : 0
    }
    const onLeave = () => (pushTarget = 0)
    if (!reduce) {
      window.addEventListener('pointermove', onMove)
      document.addEventListener('pointerleave', onLeave)
    }

    let raf = 0
    let visible = true
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
    io.observe(el)
    let last = performance.now()

    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!visible) return
      const now = performance.now()
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      uniforms.uTime.value += dt
      uniforms.uMouse.value.lerp(target, 0.06)
      uniforms.uPush.value += (pushTarget - uniforms.uPush.value) * 0.05
      renderer.render(scene, camera)
    }

    if (reduce) {
      uniforms.uTime.value = 2.5
      renderer.render(scene, camera)
    } else {
      tick()
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={host} className={className} aria-hidden="true" />
}
