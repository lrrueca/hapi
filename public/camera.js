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

    async draw(scanResult, storeName, datetime) {
        this.drawImage();
        this.drawTopOverlay();
        await this.drawLogo();
        this.drawAppName();
        this.drawCabconCode();
        this.drawBottomOverlay();
        this.drawStoreName(storeName);
        this.drawDateTime(datetime);
        this.drawScanResult(scanResult);
    }

    async getImage(filename) {
        const dataURL = this.canvas.toDataURL('image/png');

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

    drawImage() {
        const { canvas, ctx, video } = this;

        if (!ctx) {
            throw new Error('Could not create canvas context.');
        }

        const vw = video.videoWidth;
        const vh = video.videoHeight;

        const cw = canvas.width;
        const ch = canvas.height;

        const videoAspect = vw / vh;
        const canvasAspect = cw / ch;

        let sx = 0;
        let sy = 0;
        let sw = vw;
        let sh = vh;

        if (videoAspect > canvasAspect) {
            // Video is wider
            sw = vh * canvasAspect;
            sx = (vw - sw) / 2;
        } else {
            // Video is taller
            sh = vw / canvasAspect;
            sy = (vh - sh) / 2;
        }

        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, cw, ch);
    }

    drawTopOverlay() {
        const { ctx, canvas } = this;

        const headerHeight =
            canvas.width > 0 ? Math.round(canvas.height * 0.15) : 80;
        const gradient = ctx.createLinearGradient(0, 0, 0, headerHeight);

        gradient.addColorStop(0, 'rgba(0, 0, 0, 0.75)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = gradient;

        ctx.fillRect(0, 0, canvas.width, headerHeight);
    }

    async drawLogo() {
        const { ctx, canvas } = this;

        const logoImg = new Image();
        logoImg.src = '/Selecta_2003.svg';

        if (typeof logoImg.decode === 'function') {
            await logoImg.decode();
        } else {
            await new Promise((resolve) => {
                logoImg.onload = () => resolve();
                setTimeout(() => resolve(), 500);
            });
        }

        const paddingX = Math.floor(canvas.width * 0.04);
        const headerHeight =
            canvas.width > 0 ? Math.round(canvas.height * 0.15) : 80;

        const LOGO_WIDTH = 24;
        const logoAspect =
            logoImg.naturalWidth && logoImg.naturalHeight
                ? logoImg.naturalHeight / logoImg.naturalWidth
                : null;
        const logoH = logoAspect
            ? Math.round(logoAspect * LOGO_WIDTH)
            : Math.round(headerHeight * 0.17);

        const headerCenterY = headerHeight * 0.3;
        const logoTop = headerCenterY - logoH / 2;

        ctx.drawImage(logoImg, paddingX, logoTop + 12, LOGO_WIDTH, logoH);
    }

    drawAppName() {
        const { ctx, canvas, appName } = this;

        const paddingX = Math.floor(canvas.width * 0.04);
        const headerHeight =
            canvas.width > 0 ? Math.round(canvas.height * 0.15) : 80;
        const headerCenterY = headerHeight * 0.3;

        const fontSize = Math.max(headerHeight * 0.2, 16);
        const LOGO_WIDTH = 24;

        ctx.font = `400 ${fontSize}px 'Geist', sans-serif`;
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#f3f4f6';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
        ctx.shadowBlur = 4;

        ctx.fillText(APP_NAME, paddingX + LOGO_WIDTH + 12, headerCenterY + 12);
        ctx.shadowBlur = 0;
    }

    drawCabconCode() {
        const { ctx, canvas } = this;

        const paddingX = Math.floor(canvas.width * 0.04);
        const headerHeight =
            canvas.width > 0 ? Math.round(canvas.height * 0.15) : 80;
        const headerCenterY = headerHeight * 0.3;
        const codeFontSize = Math.max(headerHeight * 0.18, 14);

        ctx.font = `400 ${codeFontSize}px 'Geist', sans-serif`;
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';

        ctx.fillText(CABCON_CODE, canvas.width - paddingX, headerCenterY + 12);
    }

    drawBottomOverlay() {
        const { ctx, canvas } = this;

        const fadeHeight = 150;
        const gradient = ctx.createLinearGradient(
            0,
            canvas.height - fadeHeight,
            0,
            canvas.height,
        );

        gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.75)');
        ctx.fillStyle = gradient;

        ctx.fillRect(0, canvas.height - fadeHeight, canvas.width, fadeHeight);
    }

    drawStoreName(storeName) {
        const { ctx, canvas } = this;

        const paddingX = Math.floor(canvas.width * 0.04);
        const headerHeight =
            canvas.width > 0 ? Math.round(canvas.height * 0.15) : 80;
        const fontSize = Math.max(headerHeight * 0.18, 14);

        ctx.font = `400 ${fontSize}px 'Geist', sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffffff';

        ctx.fillText(storeName, paddingX, canvas.height - 20);
    }

    drawDateTime(datetime) {
        const { ctx, canvas } = this;

        const formattedTime = datetime.toLocaleTimeString();
        const formattedDate = datetime.toLocaleDateString();

        const headerHeight =
            canvas.width > 0 ? Math.round(canvas.height * 0.15) : 80;
        const fontSize = Math.max(headerHeight * 0.18, 14);

        ctx.font = `400 ${fontSize}px 'Geist', sans-serif`;
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(
            `${formattedDate} ${formattedTime}`,
            canvas.width - 12,
            canvas.height - 20,
        );
    }

    drawScanResult(result) {
        const { ctx, canvas } = this;

        const paddingX = Math.floor(canvas.width * 0.04);
        const headerHeight =
            canvas.width > 0 ? Math.round(canvas.height * 0.15) : 80;
        const fontSize = Math.max(headerHeight * 0.18, 14);

        ctx.font = `400 ${fontSize}px 'Geist', sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffffff';

        if (result !== 'Searching for barcode...') {
            ctx.fillText(result, paddingX, canvas.height - 45);
        }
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
                const canvas = new Canvas(this.video);

                await canvas.draw(
                    this.message ?? '',
                    this.store,
                    new Date(this.datetime),
                );
                await canvas.getImage(filename);

                this.message = '';
            } catch (err) {
                this.message = 'Failed to save image. Please try again.';
                console.error('Save failed:', err);
            }
        },
    });
});
