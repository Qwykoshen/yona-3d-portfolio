import { Frustum, Matrix4, Vector3, MathUtils } from 'three';

// Intersect the actual top/bottom clip planes with a vertical cylinder around
// the tower. Account for all depths (including the rotating back row), not
// just the camera distance at the tower axis. The room rotates about Y only.
export function createTowerWindow() {
    const frustum = new Frustum();
    const projection = new Matrix4();
    const origin = new Vector3();
    const window = { center: 0, period: 0 };
    return (camera, tower, radius, naturalPeriod, halfHeight) => {
        tower.getWorldPosition(origin);
        camera.updateWorldMatrix(true, false);
        frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
        // Outermost possible intersection (a point on the cylinder can
        // be inside this plane even when its axis is just outside it).
        function outside(plane) {
            const { x, y, z } = plane.normal;
            return (-radius * Math.hypot(x, z) - plane.distanceToPoint(origin)) / y;
        }
        const low = outside(frustum.planes[2]) - halfHeight;
        const high = outside(frustum.planes[3]) + halfHeight;
        window.center = (low + high) / 2;
        window.period = Math.max(naturalPeriod, high - low);
        return window;
    };
}

// Keep all seven rings and their stagger. Only when the view physically spans
// more than seven ring pitches (e.g. approaching the door) expand the pitch
// proportionally rather than leave one big gap or render duplicate devices.
export function towerY(baseY, phase, naturalPeriod, { center, period }, anchor = 0) {
    const y = anchor + (baseY + phase) * period / naturalPeriod;
    const bottom = center - period / 2;
    return bottom + MathUtils.euclideanModulo(y - bottom, period);
}

// Both room paint shaders append their spatial wipe after this final Three
// chunk. Once entry is complete, a finished wipe must not leave a permanent
// world-space clipping plane when the user pans below the original tower.
export function finishStudioWipe(shader) {
    shader.fragmentShader = shader.fragmentShader.replace('#include <dithering_fragment>',
        '#include <dithering_fragment>\nif (uPaintProgress >= 1.0) return;');
}

export const coverTarget = (hovered, touch) => hovered && !touch ? 1 : 0;
export function addCoverSaturation(shader, saturation) {
    shader.uniforms.uCoverSaturation = saturation;
    shader.fragmentShader = 'uniform float uCoverSaturation;\n' + shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        float luminance = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        diffuseColor.rgb = mix(vec3(luminance), diffuseColor.rgb, uCoverSaturation);`);
}
