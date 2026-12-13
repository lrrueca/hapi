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
    });
});
