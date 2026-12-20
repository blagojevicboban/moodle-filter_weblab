// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Canvas exercises of the group "Web design 2 (curriculum 2024)".
 *
 * @module     filter_weblab/presets_canvas-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {svgData} from './presetutil-lazy';

/** The page style every canvas exercise starts with. */
const STYLE = `body {
    font-family: system-ui, sans-serif;
    margin: 0.5rem;
}

canvas {
    border: 1px solid #999;
    background: #fff;
}
`;

/**
 * One canvas exercise.
 *
 * @param {string} id
 * @param {string} js starting JavaScript
 * @param {Object} [size] size of the canvas and extra HTML after it
 * @param {number} [size.width]
 * @param {number} [size.height]
 * @param {string} [size.after]
 * @returns {Object} preset
 */
const canvas = (id, js, {width = 320, height = 240, after = ''} = {}) => ({
    id,
    category: 'design2',
    files: {
        html: `<canvas id="canvas" width="${width}" height="${height}">Your browser does not support canvas.</canvas>
${after}`,
        css: STYLE,
        js: `const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

${js}`,
    },
    tabs: {css: 'hidden'},
});

const STAR = svgData('0 0 40 40', '<polygon points="20,2 25,15 39,15 28,24 32,38 20,30 8,38 12,24 1,15 15,15" fill="#f59f00"/>');

/** The canvas exercises, in the order of the curriculum. */
export const CANVAS_PRESETS = [
    canvas('canvas_rect', `// The point (0, 0) is the top left corner. x grows to the right, y grows down.
ctx.fillStyle = 'steelblue';
ctx.fillRect(20, 20, 120, 80);

ctx.strokeStyle = 'black';
ctx.strokeRect(160, 20, 120, 80);

// clearRect makes a part of the canvas transparent again.
ctx.clearRect(50, 40, 60, 40);

// Task: draw a red square with a side of 60 in the bottom right corner.
`),
    canvas('canvas_robot', `// Head
ctx.fillStyle = '#8d99ae';
ctx.fillRect(120, 20, 80, 60);

// Eyes
ctx.fillStyle = '#2b2d42';
ctx.fillRect(135, 40, 15, 10);
ctx.fillRect(170, 40, 15, 10);

// Body
ctx.fillStyle = '#457b9d';
ctx.fillRect(100, 85, 120, 90);

// Task: add two arms, two legs and a mouth made of rectangles.
`),
    canvas('canvas_fence', `// One board of the fence: two rectangles and a square on the top.
function board(x) {
    ctx.fillStyle = '#a47148';
    ctx.fillRect(x, 80, 20, 100);
    ctx.fillRect(x + 4, 66, 12, 14);
    ctx.fillRect(x + 6, 58, 8, 8);
}

for (let i = 0; i < 4; i++) {
    board(20 + i * 30);
}

// Task: fill the whole width of the canvas with boards and add two horizontal rails.
`),
    canvas('canvas_paths', `// A path: begin, move to the first point, draw lines, close, then stroke or fill.
ctx.beginPath();
ctx.moveTo(60, 180);
ctx.lineTo(160, 40);
ctx.lineTo(260, 180);
ctx.closePath();
ctx.fillStyle = '#ffd166';
ctx.fill();
ctx.lineWidth = 3;
ctx.stroke();

// Task: draw a house: a square with a triangle as the roof and a door.
`),
    canvas('canvas_arcs', `// arc(x, y, radius, startAngle, endAngle): the angles are in radians, a full circle is 2 * Math.PI.
ctx.beginPath();
ctx.arc(100, 110, 60, 0, 2 * Math.PI);
ctx.stroke();

ctx.beginPath();
ctx.arc(100, 120, 35, 0, Math.PI);
ctx.stroke();

// A curve with two control points.
ctx.beginPath();
ctx.moveTo(180, 180);
ctx.bezierCurveTo(200, 40, 270, 220, 300, 80);
ctx.strokeStyle = 'crimson';
ctx.stroke();

// Task: finish the face: add two eyes and a nose.
`),
    canvas('canvas_styles', `ctx.lineWidth = 12;
ctx.strokeStyle = '#2a9d8f';

['butt', 'round', 'square'].forEach(function(cap, i) {
    ctx.lineCap = cap;
    ctx.beginPath();
    ctx.moveTo(30, 30 + i * 30);
    ctx.lineTo(200, 30 + i * 30);
    ctx.stroke();
});

ctx.setLineDash([12, 6]);
ctx.lineWidth = 3;
ctx.strokeRect(30, 120, 170, 60);
ctx.setLineDash([]);

ctx.globalAlpha = 0.5;
ctx.fillStyle = 'orange';
ctx.fillRect(150, 140, 100, 70);
ctx.globalAlpha = 1;

// Task: draw three lines that meet in sharp corners and try lineJoin: 'miter', 'round' and 'bevel'.
`),
    canvas('canvas_text', `ctx.font = 'bold 32px sans-serif';
ctx.fillStyle = '#1d3557';
ctx.fillText('Web design', 20, 60);

ctx.font = 'italic 24px serif';
ctx.strokeStyle = '#e63946';
ctx.strokeText('on a canvas', 20, 100);

ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.font = '20px sans-serif';
ctx.fillText('centre', canvas.width / 2, canvas.height / 2 + 40);

// Task: draw a name tag: a frame with your name and your class in the middle.
`),
    canvas('canvas_image', `// drawImage needs a loaded image. This one is written into the address, so no file is needed.
const star = new Image();
star.onload = function() {
    ctx.drawImage(star, 20, 20);
    ctx.drawImage(star, 90, 20, 80, 80);
    ctx.drawImage(star, 190, 20, 120, 120);
    // Task: draw a row of small stars along the bottom with a loop.
};
star.src = '${STAR}';
`),
    canvas('canvas_math', `// A labelled cuboid: the front face, the back face and the edges between them.
const a = 140;
const b = 100;
const d = 50;

ctx.strokeRect(50, 90, a, b);
ctx.setLineDash([6, 4]);
ctx.strokeRect(50 + d, 90 - d, a, b);
ctx.setLineDash([]);

[[50, 90], [50 + a, 90], [50, 90 + b], [50 + a, 90 + b]].forEach(function(p) {
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    ctx.lineTo(p[0] + d, p[1] - d);
    ctx.stroke();
});

ctx.font = '16px sans-serif';
ctx.fillText('a', 50 + a / 2, 90 + b + 18);
ctx.fillText('b', 30, 90 + b / 2);
ctx.fillText('c', 50 + a + d / 2 + 6, 90 + b - d / 2 + 6);

// Task: draw a pyramid with a square base and label its height h.
`),
    canvas('canvas_game', `// Catch the ball: move the paddle with the left and right arrow keys. Click the canvas first.
const paddle = {x: 130, width: 60, step: 0};
const ball = {x: 160, y: 20, dx: 2, dy: 2, r: 8};
let score = 0;

document.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowLeft') {
        paddle.step = -5;
        e.preventDefault();
    } else if (e.key === 'ArrowRight') {
        paddle.step = 5;
        e.preventDefault();
    }
});
document.addEventListener('keyup', function() {
    paddle.step = 0;
});

function frame() {
    paddle.x = Math.max(0, Math.min(canvas.width - paddle.width, paddle.x + paddle.step));
    ball.x += ball.dx;
    ball.y += ball.dy;
    if (ball.x < ball.r || ball.x > canvas.width - ball.r) {
        ball.dx = -ball.dx;
    }
    if (ball.y < ball.r) {
        ball.dy = -ball.dy;
    }
    const hit = ball.y > canvas.height - 20 - ball.r && ball.x > paddle.x && ball.x < paddle.x + paddle.width;
    if (hit && ball.dy > 0) {
        ball.dy = -ball.dy;
        score++;
    }
    if (ball.y > canvas.height) {
        ball.y = 20;
        score = 0;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#264653';
    ctx.fillRect(paddle.x, canvas.height - 20, paddle.width, 8);
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, 2 * Math.PI);
    ctx.fillStyle = '#e76f51';
    ctx.fill();
    ctx.font = '14px sans-serif';
    ctx.fillText('Score: ' + score, 8, 18);
    requestAnimationFrame(frame);
}
frame();

// Task: make the ball faster after every fifth catch.
`),
];
