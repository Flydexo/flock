const canvas = document.querySelector("#canvas") as HTMLCanvasElement;
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;

const vision_radius = 200;
const close_radius = 200;
const align_radius = 150;
const avoid_radius = 10;

let drawBird = (id: number, x: number, y: number, rotation: number) => {
  if (id == 0) {
    ctx.beginPath();
    ctx.fillStyle = "blue";
    ctx.arc(x + 4, y, close_radius, 0, 2 * Math.PI);
    ctx.fill();
    ctx.closePath();
    ctx.fillStyle = "green";
    ctx.beginPath();
    ctx.arc(x + 4, y, align_radius, 0, 2 * Math.PI);
    ctx.fill();
    ctx.closePath();
    ctx.beginPath();
    ctx.fillStyle = "red";
    ctx.arc(x + 4, y, avoid_radius, 0, 2 * Math.PI);
    ctx.fill();
    ctx.closePath();
  }
  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-rotation);
  ctx.translate(-x, -y);
  ctx.moveTo(x + 4, y);
  ctx.lineTo(x - 4, y + 4);
  ctx.lineTo(x - 4, y - 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

let distance = (bird1, bird2) => {
  return Math.sqrt((bird1.x - bird2.x) ** 2 + (bird1.y - bird2.y) ** 2);
};

drawBird(75, 50, Math.PI / 2);

const rotate_speed = Math.PI / 120;

let birds = [];

for (let i = 0; i < 100; i++) {
  birds.push({
    id: i,
    rotation: Math.random() * 2 * Math.PI,
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    speed: { norm: 1 + Math.random() * 1, theta: Math.random() * 2 * Math.PI },
  });
}

const draw = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < birds.length; i++) {
    let angle = birds[i].speed.theta;
    let barrier = Math.random() * 0.3 + 0.1;
    let bordered = false;
    if (birds[i].y >= canvas.height - 100) {
      bordered = true;
      if (Math.sin(birds[i].speed.theta) <= barrier) {
        if (Math.cos(birds[i].speed.theta) >= 0) {
          birds[i].speed.theta +=
            birds[i].speed.norm / (canvas.height - birds[i].y);
        } else {
          birds[i].speed.theta -=
            birds[i].speed.norm / (canvas.height - birds[i].y);
        }
      }
    }
    if (birds[i].y <= 100) {
      bordered = true;
      if (Math.sin(birds[i].speed.theta) >= -barrier) {
        if (Math.cos(birds[i].speed.theta) >= 0) {
          birds[i].speed.theta -= birds[i].speed.norm / birds[i].y;
        } else {
          birds[i].speed.theta += birds[i].speed.norm / birds[i].y;
        }
      }
    }
    if (birds[i].x >= canvas.width - 100) {
      bordered = true;
      if (Math.cos(birds[i].speed.theta) >= -barrier) {
        if (Math.sin(birds[i].speed.theta) >= 0) {
          birds[i].speed.theta +=
            birds[i].speed.norm / (canvas.width - birds[i].x);
        } else {
          birds[i].speed.theta -=
            birds[i].speed.norm / (canvas.width - birds[i].x);
        }
      }
    }
    if (birds[i].x <= 100) {
      bordered = true;
      if (Math.cos(birds[i].speed.theta) <= barrier) {
        if (Math.sin(birds[i].speed.theta) >= 0) {
          birds[i].speed.theta -= birds[i].speed.norm / birds[i].x;
        } else {
          birds[i].speed.theta += birds[i].speed.norm / birds[i].x;
        }
      }
    }
    if (!bordered) {
      birds[i].speed.theta -= (Math.PI / 6) * Math.cos(birds[i].rotation);
      birds[i].rotation += rotate_speed % (2 * Math.PI);
      angle =
        birds[i].speed.theta + (Math.PI / 6) * Math.cos(birds[i].rotation);
      birds[i].speed.theta = angle;
      let birdsInVision = birds.filter(
        (b) => b.id != i && distance(b, birds[i]) < vision_radius,
      );
      let birdsInAvoidCircle = birdsInVision.filter(
        (b) => distance(b, birds[i]) < avoid_radius,
      );
      if (birdsInAvoidCircle.length > 0) {
        let vector = { x: 0, y: 0 };
        birdsInAvoidCircle.forEach((b) => {
          vector.x -= b.x - birds[i].x;
          vector.y -= b.y - birds[i].y;
        });
        birds[i].speed.theta -=
          (birds[i].speed.theta - Math.atan2(-vector.y, vector.x)) / 10;
      } else {
        let birdsInAlignCircle = birdsInVision.filter(
          (b) => distance(b, birds[i]) <= align_radius,
        );
        if (birdsInAlignCircle.length > 0) {
          let speed = { norm: 0, theta: 0 };
          birdsInAlignCircle.forEach((b) => {
            speed.norm += b.speed.norm;
            speed.theta += b.speed.theta;
          });
          speed.norm /= birdsInAlignCircle.length;
          speed.theta /= birdsInAlignCircle.length;
          birds[i].speed.norm -= (birds[i].speed.norm - speed.norm) / 10;
          birds[i].speed.theta -= (birds[i].speed.theta - speed.theta) / 10;
        } else {
          let birdsInCloseCircle = birdsInVision.filter(
            (b) => b.id != i && distance(b, birds[i]) <= close_radius,
          );
          if (birdsInCloseCircle.length > 0) {
            let vector = { x: 0, y: 0 };
            birdsInCloseCircle.forEach((b) => {
              vector.x += b.x - birds[i].x;
              vector.y += b.y - birds[i].y;
            });
            birds[i].speed.theta -=
              (birds[i].speed.theta - Math.atan2(-vector.y, vector.x)) / 10;
          }
        }
      }
    }
    birds[i].x += birds[i].speed.norm * Math.cos(-angle);
    birds[i].y += birds[i].speed.norm * Math.sin(-angle);
    drawBird(i, birds[i].x, birds[i].y, angle);
  }
  requestAnimationFrame(draw);
};

const main = () => {
  requestAnimationFrame(draw);
};

main();
