const APP_NAME = 'Hapi';
const CABCON_CODE = 'CABCONJAN2020';

class Canvas {
    video;
    canvas;
    ctx;

    constructor(video) {
        this.video = video;

        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');

        const canvasWidth = this.video.clientWidth;
        const canvasHeight = this.video.clientHeight;

        if (canvasWidth === 0 || canvasHeight === 0) {
            throw new Error('Video not rendered yet. Please wait.');
        }

        this.canvas.width = canvasWidth;
        this.canvas.height = canvasHeight;
    }

    async getImage(filename) {
        const container = document.querySelector('#camera-view');
        const capturedCanvas = await html2canvas(container);
        const dataURL = capturedCanvas.toDataURL('image/png');

        if (!dataURL || dataURL === 'data:,') {
            throw new Error('Failed to capture image with overlay.');
        }

        const blob = await (await fetch(dataURL)).blob();
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = filename;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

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

                const filename = `captured_${store}_${Date.now()}.png`;
                await this.getImage(filename);

                this.message = '';
            } catch (err) {
                this.message = 'Failed to save image. Please try again.';
                console.error('Save failed:', err);
            }
        },

        async getImage(filename) {
            const container = document.querySelector('#camera-view');
            const capturedCanvas = await html2canvas(container);
            const dataURL = capturedCanvas.toDataURL('image/png');

            if (!dataURL || dataURL === 'data:,') {
                throw new Error('Failed to capture image with overlay.');
            }

            const blob = await (await fetch(dataURL)).blob();
            const url = URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            link.download = filename;

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        },
    });
});
