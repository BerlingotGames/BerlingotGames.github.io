(function () {
    'use strict';

    var utils = {
        degreesToRads: function (degrees) {
            return degrees / 180 * Math.PI;
        },

        randomInt: function (min, max) {
            return min + Math.random() * (max - min + 1);
        }
    };

    var canvas = document.getElementById("canvas");
    var ctx = canvas.getContext('2d', {willReadFrequently: true});
    var W, H;

    var gridX = 5;
    var gridY = 5;

    var messageValue = "BerlingotGames";
    var gravity = 0;
    var duration = 0.4;
    var speed = 0.1;
    var radius = 0.1;

    var colors = ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4CAF50', '#8BC34A', '#CDDC39', '#FFEB3B', '#FFC107', '#FF9800', '#FF5722'];

    function Shape(x, y, text) {
        this.x = x;
        this.y = y;
        this.size = 120;

        this.text = text;
        this.placement = [];
    }

    Shape.prototype.getValue = function () {
        ctx.textAlign = "center";
        ctx.font = "bold " + this.size + "px arial";
        ctx.fillText(this.text, this.x, this.y);

        var data = ctx.getImageData(0, 0, W, H);
        var buffer32 = new Uint32Array(data.data.buffer);

        for (var y = 0; y < H; y += gridY) {
            for (var x = 0; x < W; x += gridX) {
                if (buffer32[y * W + x]) {
                    this.placement.push(new Particle(x, y));
                }
            }
        }
        ctx.clearRect(0, 0, W, H);
    };

    function Particle(x, y) {
        this.radius = 1.1;
        this.futurRadius = utils.randomInt(radius, radius + 3);

        this.x = x;
        this.y = y;

        this.dying = false;

        this.base = [x, y];

        this.vx = 0;
        this.vy = 0;
        this.friction = .99;
        this.color = colors[Math.floor(Math.random() * colors.length)];

        this.setSpeed(utils.randomInt(.1, .5));
        this.setHeading(utils.randomInt(utils.degreesToRads(0), utils.degreesToRads(360)));
    }

    Particle.prototype.getSpeed = function () {
        return Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    };

    Particle.prototype.setSpeed = function (newSpeed) {
        var heading = this.getHeading();
        this.vx = Math.cos(heading) * newSpeed;
        this.vy = Math.sin(heading) * newSpeed;
    };

    Particle.prototype.getHeading = function () {
        return Math.atan2(this.vy, this.vx);
    };

    Particle.prototype.setHeading = function (heading) {
        var currentSpeed = this.getSpeed();
        this.vx = Math.cos(heading) * currentSpeed;
        this.vy = Math.sin(heading) * currentSpeed;
    };

    Particle.prototype.update = function () {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += gravity;

        this.vx *= this.friction;
        this.vy *= this.friction;

        if (this.radius < this.futurRadius && this.dying === false) {
            this.radius += duration;
        } else {
            this.dying = true;
        }

        if (this.dying === true) {
            this.radius -= duration;
        }

        ctx.beginPath();
        ctx.fillStyle = this.color;
        ctx.arc(this.x, this.y, Math.max(this.radius, 0), 0, Math.PI * 2);
        ctx.fill();
        ctx.closePath();

        if (this.y < 0 || this.radius < 1) {
            this.x = this.base[0];
            this.dying = false;
            this.y = this.base[1];
            this.radius = 1.1;
            this.setSpeed(speed);
            this.futurRadius = utils.randomInt(radius, radius + 3);
            this.setHeading(utils.randomInt(utils.degreesToRads(0), utils.degreesToRads(360)));
        }
    };

    var message;

    function init() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
        message = new Shape(W / 2, H / 4, messageValue);
        message.getValue();
    }

    // Small tolerance so 60 Hz displays aren't halved to 30 fps by timestamp jitter.
    var frameInterval = 1000 / 60 - 2;
    var lastFrame = 0;

    function update(timestamp) {
        requestAnimationFrame(update);

        // Cap the speed on high refresh-rate screens, since particles move a fixed amount per frame.
        if (timestamp - lastFrame < frameInterval) {
            return;
        }
        lastFrame = timestamp;

        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < message.placement.length; i++) {
            message.placement[i].update();
        }
    }

    var resizeTimer;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(init, 150);
    });

    init();
    requestAnimationFrame(update);
})();
