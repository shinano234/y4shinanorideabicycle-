import * as THREE from 'three';
import { CyclistCustomization, FootballClub } from '../types/game';
import { BikeAndCyclistRig, getTireCompoundColor, getVisorAppearance } from './BikeAndCyclistBuilder';
import {
  createBrakeDiscTexture,
  createCarbonWeaveNormalTexture,
  createCarbonWeaveTexture,
  createContactShadowTexture,
  createF1DashTexture,
  createFabricNormalTexture,
  createJerseyTexture,
  createTireNormalTexture,
  createTireRoughnessTexture,
} from './textures';

function createF1ChassisProfileGeometry(): THREE.ExtrudeGeometry {
  // Side-elevation silhouette of modern F1 monocoque + nose cone (+Z forward -> mapped via rotateY)
  const shape = new THREE.Shape();
  shape.moveTo(-1.45, 0.11); // Rear diffuser tail bottom
  shape.lineTo(0.85, 0.11);  // Flat plank floor front
  shape.lineTo(1.75, 0.15);  // Underside nose rise
  shape.lineTo(2.08, 0.19);  // Low aero nose tip
  shape.quadraticCurveTo(2.12, 0.25, 1.92, 0.28); // Nose tip upper bevel
  shape.lineTo(0.72, 0.44);  // Front bulkhead slope
  shape.lineTo(0.22, 0.46);  // Cockpit lip
  shape.lineTo(-0.08, 0.46); // Cockpit opening
  shape.lineTo(-0.34, 0.68); // Airbox roll hoop crest
  shape.quadraticCurveTo(-0.78, 0.66, -1.42, 0.34); // Tapered engine cowling
  shape.lineTo(-1.48, 0.16);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 5,
    curveSegments: 20,
  });
  // Extrusion is along +Z, profile X is car Z, profile Y is car Y.
  // Rotate -90 deg around Y so profile +X maps to +Z (forward), and center width along X.
  geo.translate(0, 0, -0.21);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

function createF1SidepodGeometry(): THREE.ExtrudeGeometry {
  // Sidepod sculpted downwash side profile
  const shape = new THREE.Shape();
  shape.moveTo(-0.68, 0.0);
  shape.lineTo(0.55, 0.0);
  shape.lineTo(0.66, 0.22);  // Leading undercut lip
  shape.quadraticCurveTo(0.28, 0.26, -0.15, 0.23);
  shape.quadraticCurveTo(-0.55, 0.17, -0.72, 0.07);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.31,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.025,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geo.translate(0, 0, -0.155);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

function createF1Wheel(
  radius: number,
  width: number,
  rimMat: THREE.Material,
  tireMat: THREE.Material,
  stripeMat: THREE.Material,
  chromeMat: THREE.Material,
  discMat: THREE.Material,
  caliperMat: THREE.Material,
  sideSign: -1 | 1
): THREE.Group {
  const wheel = new THREE.Group();

  // Wide slick F1 tire carcass
  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 48);
  tireGeo.rotateZ(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, tireMat);
  tire.castShadow = true;
  tire.receiveShadow = true;
  wheel.add(tire);

  // Rounded tire shoulders
  [-width * 0.44, width * 0.44].forEach((xOff) => {
    const shoulderGeo = new THREE.TorusGeometry(radius - 0.028, 0.03, 16, 48);
    shoulderGeo.rotateY(Math.PI / 2);
    const shoulder = new THREE.Mesh(shoulderGeo, tireMat);
    shoulder.position.x = xOff;
    wheel.add(shoulder);
  });

  // Pirelli-style sidewall compound stripe
  [-width * 0.506, width * 0.506].forEach((xOff) => {
    const stripeGeo = new THREE.RingGeometry(radius * 0.62, radius * 0.71, 48);
    stripeGeo.rotateY(xOff > 0 ? Math.PI / 2 : -Math.PI / 2);
    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    stripe.position.x = xOff;
    wheel.add(stripe);
  });

  // Recessed alloy wheel barrel
  const rimGeo = new THREE.CylinderGeometry(radius * 0.58, radius * 0.58, width * 0.92, 36);
  rimGeo.rotateZ(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, rimMat);
  wheel.add(rim);

  // Sculpted 5-twin alloy spokes + center-lock nut
  for (let i = 0; i < 5; i++) {
    const spokeGeo = new THREE.BoxGeometry(width * 0.95, 0.028, radius * 1.02);
    const spoke = new THREE.Mesh(spokeGeo, chromeMat);
    spoke.rotation.x = (i / 5) * Math.PI;
    wheel.add(spoke);
  }

  const nutGeo = new THREE.CylinderGeometry(0.044, 0.044, width * 1.05, 20);
  nutGeo.rotateZ(Math.PI / 2);
  const nut = new THREE.Mesh(nutGeo, stripeMat);
  wheel.add(nut);

  // Internal carbon-ceramic brake rotor & painted brake caliper (glows hot under braking!)
  const rotorGeo = new THREE.CylinderGeometry(radius * 0.48, radius * 0.48, 0.032, 32);
  rotorGeo.rotateZ(Math.PI / 2);
  const rotor = new THREE.Mesh(rotorGeo, discMat);
  rotor.position.x = -sideSign * width * 0.28;
  wheel.add(rotor);

  const caliperGeo = new THREE.BoxGeometry(0.068, radius * 0.28, radius * 0.24);
  const caliper = new THREE.Mesh(caliperGeo, caliperMat);
  caliper.position.set(-sideSign * width * 0.28, radius * 0.22, -radius * 0.24);
  wheel.add(caliper);

  return wheel;
}

export function buildF1Car(
  initialCustom: CyclistCustomization,
  initialClub: FootballClub,
  raceNumber = '10',
  maxAnisotropy = 8
): BikeAndCyclistRig {
  const root = new THREE.Group();
  const carGroup = new THREE.Group();
  root.add(carGroup);

  // Ground contact shadow under F1 chassis
  const shadowTex = createContactShadowTexture();
  const shadowGeo = new THREE.PlaneGeometry(2.15, 4.3);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.66,
  });
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.position.set(0, 0.014, 0.05);
  root.add(contactShadow);

  const carbonTex = createCarbonWeaveTexture(maxAnisotropy);
  const carbonNormalTex = createCarbonWeaveNormalTexture(maxAnisotropy);
  const tireNormalTex = createTireNormalTexture(maxAnisotropy);
  const tireRoughnessTex = createTireRoughnessTexture(maxAnisotropy);
  const brakeDiscTex = createBrakeDiscTexture(maxAnisotropy);
  const fabricNormalTex = createFabricNormalTexture(maxAnisotropy);
  const f1DashTex = createF1DashTexture();

  // Materials
  const primaryColor = initialCustom.useClubColors
    ? initialClub.primaryColor
    : initialCustom.bikeColor;
  const secondaryColor = initialCustom.useClubColors
    ? initialClub.secondaryColor
    : initialCustom.jerseySecondary;
  const accentColor = initialCustom.useClubColors
    ? initialClub.accentColor
    : initialCustom.jerseyAccent;

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: primaryColor,
    metalness: 0.52,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.32,
  });

  const secondaryMat = new THREE.MeshPhysicalMaterial({
    color: secondaryColor,
    metalness: 0.44,
    roughness: 0.18,
    clearcoat: 0.92,
    clearcoatRoughness: 0.07,
    envMapIntensity: 1.25,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.15,
    metalness: 0.45,
    roughness: 0.28,
  });

  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e28,
    map: carbonTex,
    normalMap: carbonNormalTex,
    normalScale: new THREE.Vector2(0.75, 0.75),
    metalness: 0.3,
    roughness: 0.42,
    envMapIntensity: 1.18,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x15171d,
    normalMap: tireNormalTex,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: tireRoughnessTex,
    metalness: 0.04,
    roughness: 0.9,
  });

  const rimMat = new THREE.MeshStandardMaterial({
    color: initialCustom.rimColor || '#1c222e',
    metalness: 0.84,
    roughness: 0.22,
    envMapIntensity: 1.2,
  });

  const tireStripeMat = new THREE.MeshStandardMaterial({
    color: getTireCompoundColor(initialCustom.tireCompound, accentColor),
    emissive: getTireCompoundColor(initialCustom.tireCompound, accentColor),
    emissiveIntensity: 0.16,
    metalness: 0.3,
    roughness: 0.35,
  });

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8e0ea,
    metalness: 0.95,
    roughness: 0.12,
    anisotropy: 0.8,
    envMapIntensity: 1.35,
  });

  const brakeDiscMat = new THREE.MeshStandardMaterial({
    color: 0x525864,
    map: brakeDiscTex,
    emissive: 0xff4500,
    emissiveIntensity: 0.0,
    metalness: 0.78,
    roughness: 0.36,
  });

  const caliperMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    metalness: 0.58,
    roughness: 0.26,
  });

  const helmetMat = new THREE.MeshPhysicalMaterial({
    color: initialCustom.helmetColor,
    metalness: 0.36,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.32,
  });

  const initVisor = getVisorAppearance(initialCustom.visorStyle);
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: initVisor.color,
    metalness: initVisor.metalness,
    roughness: 0.05,
    clearcoat: 1.0,
    iridescence: initVisor.iridescence,
    iridescenceIOR: 1.4,
    envMapIntensity: 1.45,
    transparent: initVisor.opacity < 1,
    opacity: initVisor.opacity,
  });

  let currentRaceNumber = initialCustom.raceNumber || raceNumber;
  let liveryTex = createJerseyTexture({
    primary: primaryColor,
    secondary: secondaryColor,
    accent: accentColor,
    pattern: initialCustom.useClubColors ? initialClub.pattern : initialCustom.jerseyPattern,
    clubCode: initialClub.shortCode,
    raceNumber: currentRaceNumber,
    maxAnisotropy,
  });

  const liveryMat = new THREE.MeshPhysicalMaterial({
    map: liveryTex,
    normalMap: fabricNormalTex,
    normalScale: new THREE.Vector2(0.32, 0.32),
    metalness: 0.38,
    roughness: 0.2,
    clearcoat: 0.95,
    clearcoatRoughness: 0.07,
    envMapIntensity: 1.28,
  });

  const shortsMat = new THREE.MeshStandardMaterial({
    color: initialCustom.shortsColor,
    normalMap: fabricNormalTex,
    normalScale: new THREE.Vector2(0.4, 0.4),
    roughness: 0.8,
  });
  const shoesMat = new THREE.MeshStandardMaterial({
    color: initialCustom.shoesColor,
    roughness: 0.45,
  });
  const glovesMat = new THREE.MeshStandardMaterial({
    color: initialCustom.glovesColor,
    normalMap: fabricNormalTex,
    normalScale: new THREE.Vector2(0.4, 0.4),
    roughness: 0.72,
  });

  // 1. Carbon Venturi Underfloor + Edge Wings + Rear Diffuser
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.042, 3.12), carbonMat);
  floor.position.set(0, 0.082, -0.04);
  floor.castShadow = true;
  floor.receiveShadow = true;
  carGroup.add(floor);

  [-0.73, 0.73].forEach((fx) => {
    const floorEdge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.018, 2.15), secondaryMat);
    floorEdge.position.set(fx, 0.095, -0.15);
    carGroup.add(floorEdge);
  });

  [-0.26, -0.09, 0.09, 0.26].forEach((dx) => {
    const strake = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.13, 0.46), carbonMat);
    strake.position.set(dx, 0.13, -1.56);
    carGroup.add(strake);
  });

  // 2. Sculpted Extruded Monocoque + Tapered Nose Cone (+Z forward)
  const chassisMesh = new THREE.Mesh(createF1ChassisProfileGeometry(), bodyMat);
  chassisMesh.castShadow = true;
  chassisMesh.receiveShadow = true;
  carGroup.add(chassisMesh);

  // Nose tip livery cap & front wing mounting pylons
  const noseTip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.32), secondaryMat);
  noseTip.position.set(0, 0.21, 1.98);
  carGroup.add(noseTip);

  [-0.08, 0.08].forEach((px) => {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.14, 0.18), carbonMat);
    pylon.position.set(px, 0.16, 1.9);
    carGroup.add(pylon);
  });

  // 3. Engine Cover Livery + Shark Fin + Airbox Intake + Overhead T-Cam Pod
  const engineCover = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 1.08), liveryMat);
  engineCover.position.set(0, 0.39, -0.84);
  engineCover.castShadow = true;
  carGroup.add(engineCover);

  const airbox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.44), bodyMat);
  airbox.position.set(0, 0.63, -0.35);
  airbox.castShadow = true;
  carGroup.add(airbox);

  const intakeHole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.06), carbonMat);
  intakeHole.position.set(0, 0.64, -0.12);
  carGroup.add(intakeHole);

  // Onboard broadcast T-Cam above airbox
  const tCamStem = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.075, 0.05), carbonMat);
  tCamStem.position.set(0, 0.77, -0.32);
  carGroup.add(tCamStem);
  const tCamBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.028, 0.065), accentMat);
  tCamBar.position.set(0, 0.81, -0.32);
  carGroup.add(tCamBar);

  const sharkFin = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.27, 0.88), secondaryMat);
  sharkFin.position.set(0, 0.63, -0.96);
  sharkFin.castShadow = true;
  carGroup.add(sharkFin);

  // 4. Sculpted Undercut Sidepods, Cooling Louvers & Mirrors
  const sidepodGeo = createF1SidepodGeometry();
  [-1, 1].forEach((side) => {
    const pod = new THREE.Mesh(sidepodGeo, bodyMat);
    pod.position.set(side * 0.44, 0.12, -0.28);
    pod.rotation.y = side * -0.04;
    pod.castShadow = true;
    pod.receiveShadow = true;
    carGroup.add(pod);

    const inlet = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.08), carbonMat);
    inlet.position.set(side * 0.44, 0.26, 0.34);
    carGroup.add(inlet);

    const sideTrim = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.055, 1.15), accentMat);
    sideTrim.position.set(side * 0.63, 0.23, -0.32);
    carGroup.add(sideTrim);

    // Sculpted sidepod cooling louvers
    for (let lv = 0; lv < 4; lv++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.012, 0.045), carbonMat);
      louver.position.set(side * 0.46, 0.345 - lv * 0.015, -0.05 - lv * 0.14);
      louver.rotation.x = 0.22;
      carGroup.add(louver);
    }

    // Side mirrors on aerodynamic stalks
    const mirrorStem = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.032), carbonMat);
    mirrorStem.position.set(side * 0.36, 0.44, 0.28);
    carGroup.add(mirrorStem);
    const mirrorCap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.052, 0.072), secondaryMat);
    mirrorCap.position.set(side * 0.47, 0.46, 0.28);
    carGroup.add(mirrorCap);
  });

  // 5. Multi-Element Swept Front Wing (+Z)
  const frontWingGroup = new THREE.Group();
  frontWingGroup.position.set(0, 0.105, 1.94);
  carGroup.add(frontWingGroup);

  const fwMain = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.032, 0.32), carbonMat);
  fwMain.castShadow = true;
  frontWingGroup.add(fwMain);

  const fwFlap1 = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.024, 0.18), bodyMat);
  fwFlap1.position.set(0, 0.038, -0.06);
  fwFlap1.rotation.x = 0.2;
  frontWingGroup.add(fwFlap1);

  const fwFlap2 = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.02, 0.13), secondaryMat);
  fwFlap2.position.set(0, 0.068, -0.13);
  fwFlap2.rotation.x = 0.34;
  frontWingGroup.add(fwFlap2);

  [-0.89, 0.89].forEach((xOff) => {
    const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.24, 0.46), secondaryMat);
    endplate.position.set(xOff, 0.1, -0.02);
    endplate.rotation.z = xOff > 0 ? -0.08 : 0.08;
    endplate.castShadow = true;
    frontWingGroup.add(endplate);
  });

  // 6. Dual-Plane Rear Wing + Beam Wing + DRS Flap + Endplates (-Z)
  const rearWingGroup = new THREE.Group();
  rearWingGroup.position.set(0, 0.78, -1.62);
  carGroup.add(rearWingGroup);

  const rwPylon = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.44, 0.18), carbonMat);
  rwPylon.position.set(0, -0.22, 0.04);
  rearWingGroup.add(rwPylon);

  const rwBeam = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.024, 0.16), carbonMat);
  rwBeam.position.set(0, -0.34, 0.02);
  rwBeam.rotation.x = 0.24;
  rearWingGroup.add(rwBeam);

  const rwMain = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.034, 0.26), bodyMat);
  rwMain.castShadow = true;
  rearWingGroup.add(rwMain);

  const rwDrsFlap = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.026, 0.17), secondaryMat);
  rwDrsFlap.position.set(0, 0.085, -0.09);
  rwDrsFlap.rotation.x = 0.34;
  rearWingGroup.add(rwDrsFlap);

  const drsPod = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.16), carbonMat);
  drsPod.position.set(0, 0.055, -0.02);
  rearWingGroup.add(drsPod);

  [-0.6, 0.6].forEach((xOff) => {
    const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.48, 0.4), carbonMat);
    endplate.position.set(xOff, -0.08, -0.02);
    endplate.castShadow = true;
    rearWingGroup.add(endplate);
  });

  // Rear LED Rain Light + Central Titanium Exhaust + Exhaust Glow Bore
  const tailLightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.8,
    roughness: 0.18,
  });
  const rainLight = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.05), tailLightMat);
  rainLight.position.set(0, 0.25, -1.66);
  carGroup.add(rainLight);

  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.2, 14), chromeMat);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(0, 0.34, -1.58);
  carGroup.add(exhaust);

  const exhaustGlowMat = new THREE.MeshStandardMaterial({
    color: 0x111318,
    emissive: 0xf97316,
    emissiveIntensity: 0.1,
    roughness: 0.4,
  });
  const exhaustBore = new THREE.Mesh(new THREE.CircleGeometry(0.041, 14), exhaustGlowMat);
  exhaustBore.rotation.y = Math.PI;
  exhaustBore.position.set(0, 0.34, -1.682);
  carGroup.add(exhaustBore);

  // 7. Cockpit, Driver Helmet, Shoulders, Steering Wheel & Titanium Halo
  const cockpitHole = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.56), carbonMat);
  cockpitHole.position.set(0, 0.43, 0.04);
  carGroup.add(cockpitHole);

  const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.22), secondaryMat);
  headrest.position.set(0, 0.49, -0.12);
  carGroup.add(headrest);

  // Driver shoulders + F1 steering wheel + illuminated telemetry LCD + gloves
  const driverShoulders = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.085, 0.18, 8, 16),
    liveryMat
  );
  driverShoulders.rotation.z = Math.PI / 2;
  driverShoulders.position.set(0, 0.43, -0.02);
  carGroup.add(driverShoulders);

  const steeringWheel = new THREE.Group();
  steeringWheel.position.set(0, 0.45, 0.24);
  steeringWheel.rotation.x = -0.32;
  carGroup.add(steeringWheel);

  const swBody = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.03), carbonMat);
  steeringWheel.add(swBody);

  const swDashMat = new THREE.MeshStandardMaterial({
    map: f1DashTex,
    emissive: 0xffffff,
    emissiveMap: f1DashTex,
    emissiveIntensity: 0.9,
    roughness: 0.18,
  });
  const swDash = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.062), swDashMat);
  swDash.rotation.y = Math.PI;
  swDash.position.set(0, 0.014, -0.016);
  steeringWheel.add(swDash);

  [-0.095, 0.095].forEach((gx) => {
    const swGrip = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.06, 4, 8), glovesMat);
    swGrip.position.set(gx, 0, -0.005);
    steeringWheel.add(swGrip);
  });

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.52, 0.02);
  const initDriverScale = THREE.MathUtils.clamp(initialCustom.riderScale || 1, 0.9, 1.15);
  headGroup.scale.setScalar(0.95 + (initDriverScale - 1) * 0.5);
  carGroup.add(headGroup);

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.135, 32, 22), helmetMat);
  helmet.scale.set(0.95, 0.96, 1.12);
  helmet.castShadow = true;
  headGroup.add(helmet);

  const visorGeo = new THREE.CylinderGeometry(
    0.13,
    0.13,
    0.058,
    28,
    1,
    true,
    -Math.PI * 0.36,
    Math.PI * 0.72
  );
  const visor = new THREE.Mesh(visorGeo, visorMat);
  visor.position.set(0, 0.014, 0.018);
  headGroup.add(visor);

  // Halo protection arch
  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.25, 0.027, 14, 36, Math.PI * 1.15),
    carbonMat
  );
  haloRing.rotation.x = Math.PI / 2;
  haloRing.rotation.z = -Math.PI * 0.075;
  haloRing.position.set(0, 0.57, 0.03);
  carGroup.add(haloRing);

  const haloPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.19, 12), carbonMat);
  haloPillar.position.set(0, 0.51, 0.28);
  haloPillar.rotation.x = 0.45;
  carGroup.add(haloPillar);

  // 8. Suspension Wishbones & 4 Wheels (Front Steerable, Rear Driven)
  const frontSteerLeft = new THREE.Group();
  frontSteerLeft.position.set(-0.76, 0.28, 1.32);
  carGroup.add(frontSteerLeft);

  const frontSteerRight = new THREE.Group();
  frontSteerRight.position.set(0.76, 0.28, 1.32);
  carGroup.add(frontSteerRight);

  const frontLeftWheelSpin = createF1Wheel(
    0.28,
    0.26,
    rimMat,
    tireMat,
    tireStripeMat,
    chromeMat,
    brakeDiscMat,
    caliperMat,
    -1
  );
  frontSteerLeft.add(frontLeftWheelSpin);

  const frontRightWheelSpin = createF1Wheel(
    0.28,
    0.26,
    rimMat,
    tireMat,
    tireStripeMat,
    chromeMat,
    brakeDiscMat,
    caliperMat,
    1
  );
  frontSteerRight.add(frontRightWheelSpin);

  // 2026-style Front Wheel Aero Deflector Brows (turn with front uprights)
  [
    { grp: frontSteerLeft, side: -1 },
    { grp: frontSteerRight, side: 1 },
  ].forEach(({ grp, side }) => {
    const aeroBrow = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.34, 0.46), carbonMat);
    aeroBrow.position.set(-side * 0.175, 0.14, 0.05);
    aeroBrow.rotation.x = 0.22;
    aeroBrow.castShadow = true;
    grp.add(aeroBrow);
  });

  const rearLeftWheelSpin = createF1Wheel(
    0.3,
    0.34,
    rimMat,
    tireMat,
    tireStripeMat,
    chromeMat,
    brakeDiscMat,
    caliperMat,
    -1
  );
  rearLeftWheelSpin.position.set(-0.8, 0.3, -1.24);
  carGroup.add(rearLeftWheelSpin);

  const rearRightWheelSpin = createF1Wheel(
    0.3,
    0.34,
    rimMat,
    tireMat,
    tireStripeMat,
    chromeMat,
    brakeDiscMat,
    caliperMat,
    1
  );
  rearRightWheelSpin.position.set(0.8, 0.3, -1.24);
  carGroup.add(rearRightWheelSpin);

  [-1, 1].forEach((side) => {
    const fArmTop = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.022, 0.075), carbonMat);
    fArmTop.position.set(side * 0.46, 0.32, 1.32);
    carGroup.add(fArmTop);

    const fArmBot = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.022, 0.075), carbonMat);
    fArmBot.position.set(side * 0.46, 0.22, 1.32);
    carGroup.add(fArmBot);

    const rArmTop = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.026, 0.085), carbonMat);
    rArmTop.position.set(side * 0.48, 0.34, -1.24);
    carGroup.add(rArmTop);

    const rArmBot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.026, 0.085), carbonMat);
    rArmBot.position.set(side * 0.48, 0.22, -1.24);
    carGroup.add(rArmBot);
  });

  // 9. ERS Boost Slipstream Shimmer
  const boostGlowGeo = new THREE.ConeGeometry(0.48, 1.35, 18, 1, true);
  boostGlowGeo.rotateX(-Math.PI / 2);
  const boostGlowMat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const boostGlowMesh = new THREE.Mesh(boostGlowGeo, boostGlowMat);
  boostGlowMesh.position.set(0, 0.36, -2.05);
  carGroup.add(boostGlowMesh);

  const emptyGroup = new THREE.Group();
  let wheelAngle = 0;
  let rainPulseClock = 0;

  return {
    root,
    bikeGroup: carGroup,
    frontSteerGroup: frontSteerLeft,
    frontWheelSpin: frontLeftWheelSpin,
    rearWheelSpin: rearLeftWheelSpin,
    crankGroup: emptyGroup,
    leftPedal: emptyGroup,
    rightPedal: emptyGroup,
    torsoGroup: emptyGroup,
    headGroup,
    leftThigh: emptyGroup,
    leftShin: emptyGroup,
    leftFoot: emptyGroup,
    rightThigh: emptyGroup,
    rightShin: emptyGroup,
    rightFoot: emptyGroup,
    boostGlowMesh,
    materials: {
      frame: bodyMat,
      rim: rimMat,
      helmet: helmetMat,
      jersey: liveryMat,
      shorts: shortsMat,
      shoes: shoesMat,
      gloves: glovesMat,
    },
    updateCustomization(custom: CyclistCustomization, club: FootballClub) {
      const nextPrimary = custom.useClubColors ? club.primaryColor : custom.bikeColor;
      const nextSecondary = custom.useClubColors ? club.secondaryColor : custom.jerseySecondary;
      const nextAccent = custom.useClubColors ? club.accentColor : custom.jerseyAccent;

      bodyMat.color.set(nextPrimary);
      secondaryMat.color.set(nextSecondary);
      accentMat.color.set(nextAccent);
      accentMat.emissive.set(nextAccent);
      caliperMat.color.set(nextAccent);
      helmetMat.color.set(custom.helmetColor);
      rimMat.color.set(custom.rimColor || '#1c222e');

      const compoundHex = getTireCompoundColor(custom.tireCompound, nextAccent);
      tireStripeMat.color.set(compoundHex);
      tireStripeMat.emissive.set(compoundHex);

      const visorAppearance = getVisorAppearance(custom.visorStyle);
      visorMat.color.setHex(visorAppearance.color);
      visorMat.iridescence = visorAppearance.iridescence;
      visorMat.metalness = visorAppearance.metalness;
      visorMat.transparent = visorAppearance.opacity < 1;
      visorMat.opacity = visorAppearance.opacity;
      visorMat.needsUpdate = true;

      const dScale = 0.95 + (THREE.MathUtils.clamp(custom.riderScale || 1, 0.9, 1.15) - 1) * 0.5;
      headGroup.scale.setScalar(dScale);
      driverShoulders.scale.setScalar(dScale);

      currentRaceNumber = (custom.raceNumber || raceNumber).slice(0, 3);

      const nextTex = createJerseyTexture({
        primary: nextPrimary,
        secondary: nextSecondary,
        accent: nextAccent,
        pattern: custom.useClubColors ? club.pattern : custom.jerseyPattern,
        clubCode: club.shortCode,
        raceNumber: currentRaceNumber,
        maxAnisotropy,
      });
      liveryTex.dispose();
      liveryTex = nextTex;
      liveryMat.map = liveryTex;
      liveryMat.needsUpdate = true;
    },
    updateAnimation({
      dt,
      speedMps,
      steerAngle,
      leanAngle,
      isBoosting,
      isBraking = false,
      accelPitch = 0,
      verticalY = 0,
    }) {
      contactShadow.position.y = 0.014 - verticalY;
      shadowMat.opacity = THREE.MathUtils.clamp(0.66 - verticalY * 0.14, 0.14, 0.66);

      const wheelOmega = speedMps / 0.29;
      wheelAngle += wheelOmega * dt;
      frontLeftWheelSpin.rotation.x = wheelAngle;
      frontRightWheelSpin.rotation.x = wheelAngle;
      rearLeftWheelSpin.rotation.x = wheelAngle;
      rearRightWheelSpin.rotation.x = wheelAngle;

      // Front wheels & steering wheel steer together
      const steerYaw = steerAngle * 0.48;
      frontSteerLeft.rotation.y = THREE.MathUtils.damp(frontSteerLeft.rotation.y, steerYaw, 14, dt);
      frontSteerRight.rotation.y = THREE.MathUtils.damp(frontSteerRight.rotation.y, steerYaw, 14, dt);
      steeringWheel.rotation.z = THREE.MathUtils.damp(
        steeringWheel.rotation.z,
        -steerYaw * 0.85,
        14,
        dt
      );

      // Realistic suspension body roll in corners + pitch squat/dive on throttle & braking
      const rollTarget = -leanAngle * 0.16;
      carGroup.rotation.z = THREE.MathUtils.damp(carGroup.rotation.z, rollTarget, 10, dt);
      carGroup.rotation.x = THREE.MathUtils.damp(carGroup.rotation.x, accelPitch, 10, dt);

      // DRS flap opens when boosting
      const drsTargetX = isBoosting ? 0.04 : 0.34;
      rwDrsFlap.rotation.x = THREE.MathUtils.damp(rwDrsFlap.rotation.x, drsTargetX, 12, dt);

      // Carbon brake rotors glow orange-red, rain light pulses under ERS/braking, exhaust glows hot under load
      rainPulseClock += dt;
      const targetHeat = isBraking && speedMps > 10 ? 2.5 : 0.0;
      brakeDiscMat.emissiveIntensity = THREE.MathUtils.damp(
        brakeDiscMat.emissiveIntensity,
        targetHeat,
        isBraking ? 8 : 3,
        dt
      );
      const rainPulse =
        !isBraking && speedMps > 20
          ? 1.2 + Math.max(0, Math.sin(rainPulseClock * 18)) * 1.4
          : isBraking
            ? 3.8
            : 1.5;
      tailLightMat.emissiveIntensity = THREE.MathUtils.damp(
        tailLightMat.emissiveIntensity,
        rainPulse,
        14,
        dt
      );
      const targetExhaustHeat = isBoosting ? 2.8 : speedMps > 60 ? 1.15 : 0.1;
      exhaustGlowMat.emissiveIntensity = THREE.MathUtils.damp(
        exhaustGlowMat.emissiveIntensity,
        targetExhaustHeat,
        8,
        dt
      );

      // Driver helmet subtly looks into corner
      headGroup.rotation.y = THREE.MathUtils.damp(headGroup.rotation.y, steerAngle * 0.32, 10, dt);

      // ERS / slipstream wake glow
      const targetGlow = isBoosting ? 0.22 : 0;
      boostGlowMat.opacity = THREE.MathUtils.damp(boostGlowMat.opacity, targetGlow, 10, dt);
    },
    dispose() {
      shadowTex.dispose();
      liveryTex.dispose();
      carbonTex.dispose();
      carbonNormalTex.dispose();
      tireNormalTex.dispose();
      tireRoughnessTex.dispose();
      brakeDiscTex.dispose();
      fabricNormalTex.dispose();
      f1DashTex.dispose();
      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material.dispose();
          }
        }
      });
    },
  };
}
