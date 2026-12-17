const APP_NAME = 'Hapi';
const CABCON_CODE = 'CABCONJAN2020';
const LOGO = '/Selecta_2003.svg';

export default class Canvas {
    video = null;
    canvas = null;
    ctx = null;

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

    async draw(scanResult, storeName, dateTime) {
        this.drawImage();
        this.drawTopOverlay();
        await this.drawLogo();
        this.drawAppName();
        this.drawCabconCode();
        this.drawBottomOverlay();
        this.drawStoreName(storeName);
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
        const { canvas } = this;

        const headerHeight = Math.round(canvas.height * 0.18);

        this.drawFrostedOverlay(0, 0, canvas.width, headerHeight, 4);
    }

    async drawLogo() {
        const { ctx, canvas } = this;

        const logoImg = new Image();
        logoImg.src = LOGO;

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
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        ctx.shadowBlur = 2;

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
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        ctx.shadowBlur = 2;

        ctx.fillText(CABCON_CODE, canvas.width - paddingX, headerCenterY + 12);
    }

    drawBottomOverlay() {
        const { canvas } = this;

        const footerHeight = Math.round(canvas.height * 0.18);

        this.drawFrostedOverlay(
            0,
            canvas.height - footerHeight,
            canvas.width,
            footerHeight,
            4,
        );
    }

    drawScanResult(scanResult) {
        if (!scanResult) return;

        const { ctx, canvas } = this;

        const paddingX = Math.floor(canvas.width * 0.04);
        const headerHeight =
            canvas.width > 0 ? Math.round(canvas.height * 0.15) : 80;
        const fontSize = Math.max(headerHeight * 0.18, 14);

        ctx.font = `400 ${fontSize}px 'Geist', sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        ctx.shadowBlur = 2;

        ctx.fillText(scanResult, paddingX, canvas.height - 20);
    }

    drawStoreName(storeName) {
        const { ctx, canvas } = this;

        const headerHeight =
            canvas.width > 0 ? Math.round(canvas.height * 0.15) : 80;
        const fontSize = Math.max(headerHeight * 0.18, 14);

        ctx.font = `400 ${fontSize}px 'Geist', sans-serif`;
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(storeName, canvas.width - 12, canvas.height - 20);
    }

    drawFrostedOverlay(x, y, width, height, blur = 4) {
        const { ctx, canvas } = this;

        // Create a temporary canvas
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');

        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;

        // Copy the current canvas
        tempCtx.drawImage(canvas, 0, 0);

        // Clip to the overlay area
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, width, height);
        ctx.clip();

        // Draw the blurred background
        ctx.filter = `blur(${blur}px)`;
        ctx.drawImage(tempCanvas, 0, 0);
        ctx.filter = 'none';

        // Draw translucent white overlay
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(x, y, width, height);

        ctx.restore();
    }
}
