import type { FC } from 'hono/jsx';

const Brand: FC = ({ href }) => {
    return (
        <a href="/dealer" class="flex items-center gap-2">
            <span>
                <img src="/Selecta_2003.svg" alt="App Logo" width="24" />
            </span>
            <span>Hapi</span>
        </a>
    );
};

export default Brand;
