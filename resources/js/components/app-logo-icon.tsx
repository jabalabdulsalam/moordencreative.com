import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="404 404 792 792"
            xmlns="http://www.w3.org/2000/svg"
        >
            <g fill="currentColor">
                <polygon points="410,407 800,797 1190,407 1190,541 800,931 410,541" />
                <polygon points="410,669 785,1044 780,1049 800,1069 820,1049 815,1044 1190,669 1190,805 1171,825 1190,845 1190,1001 1091,902 800,1193 509,902 410,1001 410,845 429,825 410,805" />
            </g>
            <polygon fill="#FFCF09" points="800,550 853,603 800,656 747,603" />
        </svg>
    );
}
