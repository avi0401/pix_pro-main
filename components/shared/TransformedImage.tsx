"use client";

import { dataUrl, debounce, download, getImageSize, formatFileSize } from "@/lib/utils";
import { CldImage, getCldImageUrl } from "next-cloudinary";
import { PlaceholderValue } from "next/dist/shared/lib/get-img-props";
import Image from "next/image";
import React from "react";

const TransformedImage = ({
  image,
  type,
  title,
  transformationConfig,
  isTransforming,
  setIsTransforming,
  hasDownload = false,
  onSizeCalculated,
}: TransformedImageProps) => {
  // Helper function to filter transformation config for Cloudinary
  const getCloudinaryConfig = (config: any) => {
    if (!config) return {};

    const cloudinaryConfig: any = {};

    // Copy only Cloudinary-compatible properties
    if (config.restore) cloudinaryConfig.restore = config.restore;
    if (config.fillBackground) cloudinaryConfig.fillBackground = config.fillBackground;
    if (config.remove) cloudinaryConfig.remove = config.remove;
    if (config.recolor) cloudinaryConfig.recolor = config.recolor;
    if (config.removeBackground) cloudinaryConfig.removeBackground = config.removeBackground;
    if (config.quality) cloudinaryConfig.quality = config.quality;
    if (config.format) cloudinaryConfig.format = config.format;
    if (config.flags) cloudinaryConfig.flags = config.flags;
    if (config.gravity) cloudinaryConfig.gravity = config.gravity;

    return cloudinaryConfig;
  };

  const downloadHandler = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    e.preventDefault();

    download(
      getCldImageUrl({
        width: image?.width,
        height: image?.height,
        src: image?.publicId,
        ...getCloudinaryConfig(transformationConfig),
      }),
      title
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <h3 className="h3-bold text-dark-600">
          Transformed
        </h3>

        {hasDownload && transformationConfig && (
          <button
            className="download-btn"
            onClick={downloadHandler}
          >
            Download
          </button>
        )}
      </div>

      {/* Only show transformed image if transformation has been applied */}
      {image?.publicId && transformationConfig && !isTransforming ? (
        <div className="relative">
          <CldImage
            width={getImageSize(type, image, "width")}
            height={getImageSize(type, image, "height")}
            src={image?.publicId}
            alt={image.title}
            sizes={"(max-width: 767px) 100vw, 50vw"}
            placeholder={dataUrl as PlaceholderValue}
            className="transformed-image"
            onLoad={(e) => {
              setIsTransforming && setIsTransforming(false);
              // Calculate size for compression feature
              if (onSizeCalculated && type === "compress") {
                // Get the transformed image URL with compression settings
                const transformedUrl = getCldImageUrl({
                  width: image?.width,
                  height: image?.height,
                  src: image?.publicId,
                  ...getCloudinaryConfig(transformationConfig),
                });
                
                // Fetch the compressed image to get its size
                fetch(transformedUrl)
                  .then(response => response.blob())
                  .then(blob => {
                    onSizeCalculated(blob.size);
                  })
                  .catch(console.error);
              }
            }}
            onError={() => {
              debounce(() => {
                setIsTransforming && setIsTransforming(false);
              }, 8000)();
            }}
            {...getCloudinaryConfig(transformationConfig)}
          />
        </div>
      ) : (
        <div className="transformed-placeholder">
          {isTransforming ? (
            <div className="transforming-loader">
              <Image
                src="/assets/icons/spinner.svg"
                width={50}
                height={50}
                alt="spinner"
                className="icon-general"
              />
              <p className="text-white/80">Please wait...</p>
            </div>
          ) : (
            "Click 'Apply Transformation' to see the result"
          )}
        </div>
      )}
    </div>
  );
};

export default TransformedImage;
