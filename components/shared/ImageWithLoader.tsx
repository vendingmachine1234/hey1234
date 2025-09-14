import React from 'react';

interface ImageWithLoaderProps {
    src: string;
    className: string;
}

const ImageWithLoader: React.FC<ImageWithLoaderProps> = ({ src, className }) => {
    // By removing the JS-based loading state and animations, we rely on the browser's
    // native image loading, which will display the image as soon as it is downloaded.
    // This improves perceived performance and removes the skeleton loader as requested.
    return (
        <div className={className}>
            {src ? (
                <img
                    src={src}
                    alt=""
                    // The w-full, h-full, and object-cover properties ensure the image fills
                    // the container defined by the passed className, maintaining aspect ratio.
                    className="w-full h-full object-cover"
                />
            ) : (
                // If there's no src, a simple gray background is shown to maintain layout
                // and avoid a broken image icon.
                <div className="w-full h-full bg-gray-200"></div>
            )}
        </div>
    );
};

export default ImageWithLoader;
