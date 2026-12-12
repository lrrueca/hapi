import Layout from '../components/Layout';
import CameraView from '../components/Scan/CameraView';

const Capture = () => {
    return (
        <Layout>
            <div x-data>
                <CameraView />
            </div>
            <script src="/camera.js" defer></script>
        </Layout>
    );
};

export default Capture;
