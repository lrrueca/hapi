import { cx, css } from 'hono/css';

const CameraView = () => {
    const frosted = css`
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(4px);
        -webkit-backdrop-filter: blur(4px);
    `;

    const guide = css`
        width: calc(100% - 40px);
        height: 100px;

        &:before,
        &:after {
            content: '';
            position: absolute;
            inset: 0;
        }

        &:before {
            background:
                linear-gradient(#fff, #fff) top left / 25px 3px no-repeat,
                linear-gradient(#fff, #fff) top left / 3px 25px no-repeat,
                linear-gradient(#fff, #fff) bottom right / 25px 3px no-repeat,
                linear-gradient(#fff, #fff) bottom right / 3px 25px no-repeat;
        }

        &:after {
            background:
                linear-gradient(#fff, #fff) top right / 25px 3px no-repeat,
                linear-gradient(#fff, #fff) top right / 3px 25px no-repeat,
                linear-gradient(#fff, #fff) bottom left / 25px 3px no-repeat,
                linear-gradient(#fff, #fff) bottom left / 3px 25px no-repeat;
        }
    `;

    return (
        <div class="w-full; relative h-60" id="camera-view">
            {/* brand and cabcon code */}
            <div
                class={cx(
                    frosted,
                    'pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-2',
                )}
            >
                <div class="flex items-center gap-3">
                    <span class="w-6">
                        <img src="/Selecta_2003.svg" alt="Selecta Logo" />
                    </span>
                    <span class="text-sm leading-none font-medium text-gray-200 sm:text-base">
                        Hapi
                    </span>
                </div>
                <div class="text-base font-medium whitespace-nowrap text-white sm:text-lg">
                    CABCONJAN2020
                </div>
            </div>

            {/* video */}
            <video
                x-init="$store.camera.on($el)"
                class="absolute h-full w-full object-cover"
                autoplay
                playsinline
            ></video>

            {/* scan guide */}
            <div class="px-4" x-show="$store.camera.guide">
                <div
                    class={cx(
                        guide,
                        'absolute top-1/2 left-1/2 -translate-x-1/2 translate-y-[-50%]',
                    )}
                ></div>
            </div>

            {/* store name and date */}
            <div
                class={cx(
                    frosted,
                    'absolute bottom-0 flex w-full justify-between gap-2 px-4 py-2 text-xs text-white',
                )}
            >
                <div class="flex flex-col">
                    <div
                        x-text="$store.camera.scanResult"
                        x-show="$store.camera.scanResult"
                    ></div>
                    <div
                        x-text="$store.camera.store"
                        x-show="$store.camera.store"
                    ></div>
                </div>
                <div x-text="$store.camera.datetime"></div>
            </div>
        </div>
    );
};

export default CameraView;
