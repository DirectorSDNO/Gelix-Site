export const createHeroLightUniforms = () => ({
  uGelixIntroPosition: { value: -0.2 },
  uGelixIntroStrength: { value: 0 },
  uGelixSignalPosition: { value: 0 },
  uGelixSignalStrength: { value: 0 },
  uGelixSignalDirection: { value: 1 },
});

export const attachHeroLight = (material, uniforms) => {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = `
      attribute float gelixT;
      varying float vGelixT;
      ${shader.vertexShader}
    `.replace(
      '#include <uv_vertex>',
      '#include <uv_vertex>\nvGelixT = gelixT;',
    );

    shader.fragmentShader = `
      uniform float uGelixIntroPosition;
      uniform float uGelixIntroStrength;
      uniform float uGelixSignalPosition;
      uniform float uGelixSignalStrength;
      uniform float uGelixSignalDirection;
      varying float vGelixT;
      ${shader.fragmentShader}
    `.replace(
      '#include <emissivemap_fragment>',
      `
        #include <emissivemap_fragment>
        float gelixFacing = 0.35 + 0.65 * abs(dot(normalize(normal), normalize(vViewPosition)));
        float gelixIntroDelta = (vGelixT - uGelixIntroPosition) / 0.22;
        float gelixIntroBand = exp(-gelixIntroDelta * gelixIntroDelta) * uGelixIntroStrength;

        float gelixHead = mix(0.08, 0.92, uGelixSignalPosition);
        if (uGelixSignalDirection < 0.0) gelixHead = 1.0 - gelixHead;
        float gelixBehind = (gelixHead - vGelixT) * uGelixSignalDirection;
        float gelixCoreDelta = (vGelixT - gelixHead) / 0.052;
        float gelixCore = exp(-gelixCoreDelta * gelixCoreDelta);
        float gelixTail = (1.0 - smoothstep(0.0, 0.26, gelixBehind))
          * smoothstep(-0.02, 0.035, gelixBehind);
        float gelixSignal = (gelixCore + gelixTail * 0.34) * uGelixSignalStrength;

        vec3 gelixSignalColor = mix(vec3(0.10, 0.58, 1.0), vec3(0.72, 0.96, 1.0), gelixCore);
        totalEmissiveRadiance += vec3(0.42, 0.76, 1.0) * gelixIntroBand * gelixFacing * 0.62;
        totalEmissiveRadiance += gelixSignalColor * gelixSignal * gelixFacing * 0.95;
      `,
    );
  };
  material.customProgramCacheKey = () => 'gelix-hero-light-v1';
  material.needsUpdate = true;
};
