const APP_NAME = 'Hapi';
const CABCON_CODE = 'CABCONJAN2020';

document.addEventListener('alpine:init', () => {
    Alpine.store('camera', {
        video: null,
        stream: null,
        context: null,

        store: '',
        datetime: 'Test',

        lastTime: null,
        interval: 1000,

        message: null,
        scanResult: null,

        guide: true,

        async on(videoElem) {
            this.video = videoElem;
            this.canvas = document.createElement('canvas');
            this.context = this.canvas.getContext('2d');

            const canvasWidth = this.video.clientWidth;
            const canvasHeight = this.video.clientHeight;

            if (canvasWidth === 0 || canvasHeight === 0) {
                throw new Error('Video not rendered yet. Please wait.');
            }

            this.canvas.width = canvasWidth;
            this.canvas.height = canvasHeight;

            this.stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'environment',
                    audio: false,
                },
            });

            if (this.video && this.stream) {
                this.video.srcObject = this.stream;
                const scan = this.scan.bind(this);

                requestAnimationFrame(scan);
            }

            let now = new Date();
            let formattedTime = now.toLocaleTimeString();
            let formattedDate = now.toLocaleDateString();

            this.datetime = `${formattedDate} ${formattedTime}`;

            setInterval(() => {
                now = new Date();
                formattedTime = now.toLocaleTimeString();
                formattedDate = now.toLocaleDateString();

                this.datetime = `${formattedDate} ${formattedTime}`;
            }, 1000);
        },

        async scan(timestamp) {
            if (!('BarcodeDetector' in globalThis)) {
                this.message =
                    'Barcode Detector is not supported by this browser.';

                return;
            }

            if (!this.lastTime) {
                this.lastTime = timestamp;
            }

            const elapsed = timestamp - this.lastTime;

            if (elapsed >= this.interval) {
                this.lastTime = timestamp - (elapsed % this.interval);

                const detector = new BarcodeDetector({
                    formats: ['any'],
                });

                const video = this.video;

                if (!video) {
                    return;
                }

                await new Promise((resolve) => {
                    if (
                        video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
                    ) {
                        resolve();
                    } else {
                        video.addEventListener('loadeddata', () => resolve(), {
                            once: true,
                        });
                    }
                });

                const [result] = await detector.detect(video);

                if (result) {
                    this.message = result.rawValue;
                    this.scanResult = result.rawValue;
                }
            }

            const scan = this.scan.bind(this);

            requestAnimationFrame(scan);
        },

        reset() {
            this.message = null;
        },

        async capture() {
            try {
                if (!this.video || !this.stream) {
                    this.message =
                        'Camera is not active. Please start the camera first.';
                    return;
                }

                const store = _.chain(this.store)
                    .trim()
                    .replace(/\s+/g, '_')
                    .toLower()
                    .value();

                if (!store) {
                    this.message = 'Store name is required.';
                    return;
                }

                this.guide = false;
                await Alpine.nextTick();

                const filename = `captured_${store}_${Date.now()}.png`;
                await this.getImage(filename);

                this.message = '';
                this.guide = true;
            } catch (err) {
                this.message = 'Failed to save image. Please try again.';
                console.error('Save failed:', err);
            }
        },

        async getImage(filename) {
            const container = document.querySelector('#camera-view');
            const video = container?.querySelector('video');

            if (!container || !video) {
                throw new Error('Camera view or video element not found.');
            }

            if (!video.videoWidth || !video.videoHeight) {
                throw new Error('Camera video is not ready yet.');
            }

            const width = container.clientWidth;
            const height = container.clientHeight;

            // 1. Create the final output canvas.
            const output = document.createElement('canvas');
            output.width = width;
            output.height = height;

            const ctx = output.getContext('2d');

            // 2. Draw the camera frame with object-fit: cover cropping.
            const vw = video.videoWidth;
            const vh = video.videoHeight;
            const targetAspect = width / height;

            let sx = 0;
            let sy = 0;
            let sw = vw;
            let sh = vh;

            if (vw / vh > targetAspect) {
                sw = vh * targetAspect;
                sx = (vw - sw) / 2;
            } else {
                sh = vw / targetAspect;
                sy = (vh - sh) / 2;
            }

            ctx.drawImage(video, sx, sy, sw, sh, 0, 0, width, height);

            // 3. Clone the camera view for overlay capture.
            const overlay = container.cloneNode(true);

            // Preserve the actual rendered Alpine text.
            const originalTextElements = container.querySelectorAll('[x-text]');
            const clonedTextElements = overlay.querySelectorAll('[x-text]');

            originalTextElements.forEach((original, index) => {
                const cloned = clonedTextElements[index];

                if (cloned) {
                    cloned.textContent = original.textContent;
                }
            });

            // Remove the video from the overlay.
            overlay.querySelector('video')?.remove();

            // Remove Alpine initialization attributes.
            overlay.removeAttribute('x-init');
            overlay.querySelectorAll('[x-init]').forEach((el) => {
                el.removeAttribute('x-init');
            });

            // Position the clone offscreen.
            Object.assign(overlay.style, {
                position: 'fixed',
                left: '-10000px',
                top: '0',
                width: `${width}px`,
                height: `${height}px`,
                overflow: 'hidden',
                pointerEvents: 'none',
            });

            document.body.appendChild(overlay);

            let overlayCanvas;

            try {
                // 4. Capture the overlay.
                overlayCanvas = await html2canvas(overlay, {
                    backgroundColor: null,
                    width,
                    height,
                    scale: 1,
                    logging: false,
                });
            } finally {
                overlay.remove();
            }

            // 5. Recreate the frosted glass effect.
            const topBar = container.querySelector('.absolute.inset-x-0.top-0');
            const bottomBar = container.querySelector('.absolute.bottom-0');

            function drawFrostedBar(element) {
                if (!element) return;

                const rect = element.getBoundingClientRect();
                const containerRect = container.getBoundingClientRect();

                const x = rect.left - containerRect.left;
                const y = rect.top - containerRect.top;
                const w = rect.width;
                const h = rect.height;

                // Crop the camera image to the bar area.
                const imageData = ctx.getImageData(
                    Math.max(0, Math.floor(x)),
                    Math.max(0, Math.floor(y)),
                    Math.min(width - Math.floor(x), Math.ceil(w)),
                    Math.min(height - Math.floor(y), Math.ceil(h)),
                );

                const pixels = imageData.data;
                const original = new Uint8ClampedArray(pixels);

                const blurRadius = 4;
                const areaWidth = imageData.width;
                const areaHeight = imageData.height;

                // Horizontal box blur.
                for (let py = 0; py < areaHeight; py++) {
                    for (let px = 0; px < areaWidth; px++) {
                        for (let channel = 0; channel < 3; channel++) {
                            let total = 0;
                            let count = 0;

                            for (
                                let offset = -blurRadius;
                                offset <= blurRadius;
                                offset++
                            ) {
                                const sx = px + offset;

                                if (sx >= 0 && sx < areaWidth) {
                                    total +=
                                        original[
                                            (py * areaWidth + sx) * 4 + channel
                                        ];
                                    count++;
                                }
                            }

                            pixels[(py * areaWidth + px) * 4 + channel] =
                                total / count;
                        }
                    }
                }

                // Vertical box blur.
                const horizontal = new Uint8ClampedArray(pixels);

                for (let py = 0; py < areaHeight; py++) {
                    for (let px = 0; px < areaWidth; px++) {
                        for (let channel = 0; channel < 3; channel++) {
                            let total = 0;
                            let count = 0;

                            for (
                                let offset = -blurRadius;
                                offset <= blurRadius;
                                offset++
                            ) {
                                const sy = py + offset;

                                if (sy >= 0 && sy < areaHeight) {
                                    total +=
                                        horizontal[
                                            (sy * areaWidth + px) * 4 + channel
                                        ];
                                    count++;
                                }
                            }

                            pixels[(py * areaWidth + px) * 4 + channel] =
                                total / count;
                        }
                    }
                }

                // Draw the blurred pixels back.
                const blurCanvas = document.createElement('canvas');
                blurCanvas.width = areaWidth;
                blurCanvas.height = areaHeight;

                blurCanvas.getContext('2d').putImageData(imageData, 0, 0);

                ctx.drawImage(blurCanvas, x, y);

                // Add the translucent white tint.
                ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
                ctx.fillRect(x, y, w, h);
            }

            drawFrostedBar(topBar);
            drawFrostedBar(bottomBar);

            // 6. Draw the overlay on top.
            ctx.drawImage(overlayCanvas, 0, 0, width, height);

            // 7. Export as PNG.
            const blob = await new Promise((resolve, reject) => {
                output.toBlob((result) => {
                    if (result) {
                        resolve(result);
                    } else {
                        reject(new Error('Failed to create PNG.'));
                    }
                }, 'image/png');
            });

            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');

            link.href = url;
            link.download = filename || 'camera-capture.png';

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => URL.revokeObjectURL(url), 1000);
        },
    });
});
