import Layout from '../components/Layout';
import CameraView from '../components/Scan/CameraView';

const ScanResult = () => {
    return (
        <div class="my-8">
            <template x-if="!$store.camera.message">
                <div class="text-center">
                    <span class="loading loading-bars loading-lxl"></span>
                </div>
            </template>
            <template x-if="$store.camera.message">
                <div
                    class="my-8 text-center"
                    x-text="$store.camera.message"
                ></div>
            </template>
        </div>
    );
};

const Controls = () => {
    return (
        <div class="relative mx-auto max-w-85 space-y-4">
            <div>
                <input
                    x-model="$store.camera.store"
                    class="input w-full rounded text-center"
                    type="text"
                    placeholder="Enter store name"
                />
            </div>
            <div class="flex items-center justify-between gap-4">
                <button
                    class="btn w-1/2 shrink rounded"
                    x-on:click="$store.camera.reset()"
                >
                    <span>Reset</span>
                </button>
                <button
                    class="btn w-1/2 shrink rounded"
                    x-on:click="$store.camera.capture()"
                >
                    <span>Capture</span>
                </button>
            </div>
        </div>
    );
};

const Scan = () => {
    return (
        <Layout>
            <div x-data>
                <CameraView />
                <ScanResult />
                <Controls />
            </div>
            <script src="/html2canvas-pro.min.js" defer></script>
            <script src="/camera.js" type="module" defer></script>
            <script src="/barcode-detector.min.js" defer></script>
        </Layout>
    );
};

export default Scan;
