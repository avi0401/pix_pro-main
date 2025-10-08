"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { CldImage } from "next-cloudinary";
import { formatFileSize, download } from "@/lib/utils";
import { getCldImageUrl } from "next-cloudinary";

import {
  Pagination,
  PaginationContent,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { transformationTypes } from "@/constants";
import { IImage } from "@/lib/database/models/image.model";
import { formUrlQuery } from "@/lib/utils";

import { Button } from "../ui/button";

import { Search } from "./Search";

export const Collection = ({
  hasSearch = false,
  images,
  totalPages = 1,
  page,
}: {
  images: IImage[];
  totalPages?: number;
  page: number;
  hasSearch?: boolean;
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  // PAGINATION HANDLER
  const onPageChange = (action: string) => {
    const pageValue = action === "next" ? Number(page) + 1 : Number(page) - 1;

    const newUrl = formUrlQuery({
      searchParams: searchParams.toString(),
      key: "page",
      value: pageValue,
    });

    router.push(newUrl, { scroll: false });
  };

  return (
    <>
      <div className="collection-heading">
        <h2 className="h2-bold text-dark-600">Recent Edits</h2>
        {hasSearch && <Search />}
      </div>

      {images.length > 0 ? (
        <ul className="collection-list">
          {images.map((image) => (
            <Card image={image} key={image._id} />
          ))}
        </ul>
      ) : (
        <div className="collection-empty">
          <p className="p-20-semibold">Empty List</p>
        </div>
      )}

      {totalPages > 1 && (
        <Pagination className="mt-10">
          <PaginationContent className="flex w-full">
            <Button
              disabled={Number(page) <= 1}
              className="collection-btn"
              onClick={() => onPageChange("prev")}
            >
              <PaginationPrevious className="hover:bg-transparent hover:text-white" />
            </Button>

            <p className="flex-center p-16-medium w-fit flex-1">
              {page} / {totalPages}
            </p>

            <Button
              className="button w-32 bg-purple-gradient bg-cover text-white"
              onClick={() => onPageChange("next")}
              disabled={Number(page) >= totalPages}
            >
              <PaginationNext className="hover:bg-transparent hover:text-white" />
            </Button>
          </PaginationContent>
        </Pagination>
      )}
    </>
  );
};

const Card = ({ image }: { image: IImage }) => {
  // Get the transformation type info
  const transformationType = transformationTypes[image.transformationType as keyof typeof transformationTypes];
  
  // Download handler
  const handleDownload = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Get the transformed image URL
    const transformedUrl = getCldImageUrl({
      width: image.width,
      height: image.height,
      src: image.publicId,
      ...image.config,
    });
    
    // Download the transformed image
    download(transformedUrl, image.title);
  };
  
  return (
    <li>
      <Link href={`/transformations/${image._id}`} className="collection-card">
        <CldImage
          src={image.publicId}
          alt={image.title}
          width={image.width}
          height={image.height}
          {...image.config}
          loading="lazy"
          className="h-52 w-full rounded-[10px] object-cover"
          sizes="(max-width: 767px) 100vw, 50vw"
        />

        <div className="flex-between">
          <p className="p-20-semibold mr-3 line-clamp-1 text-dark-600">
            {image.title}
          </p>
          <Image
            src={`/assets/icons/${transformationType?.icon || 'image.svg'}`}
            alt={transformationType?.title || image.transformationType}
            width={24}
            height={24}
            className="icon-general"
          />
        </div>

        {/* Display transformation type name with download icon */}
        <div className="flex justify-between items-center mt-2">
          <span className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-full font-medium">
            {transformationType?.title || image.transformationType}
          </span>
          <div className="relative group">
            <button
              onClick={handleDownload}
              className="p-2 hover:bg-purple-100 dark:hover:bg-purple-900/20 rounded-full transition-all duration-200 text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400"
              title="Download transformed image"
            >
              <Image
                src="/assets/icons/download.svg"
                alt="Download"
                width={18}
                height={18}
                className="icon-general"
              />
            </button>
            {/* Tooltip */}
            <div className="absolute bottom-full right-0 mb-2 px-2 py-1 text-xs bg-gray-900 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
              Download
              <div className="absolute top-full right-2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
            </div>
          </div>
        </div>

        {/* Display additional transformation types if any */}
        {image.transformationTypes && image.transformationTypes.length > 1 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {image.transformationTypes.slice(1).map((type: string, index: number) => {
              const additionalType = transformationTypes[type as keyof typeof transformationTypes];
              return (
                <span 
                  key={index}
                  className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full"
                >
                  {additionalType?.title || type}
                </span>
              );
            })}
          </div>
        )}

        {/* Display size reduction only for compression */}
        {image.transformationType === "compress" && image.originalSize && image.transformedSize && (
          <div className="mt-3 space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600 dark:text-gray-400">Original Size:</span>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {formatFileSize(image.originalSize)}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600 dark:text-gray-400">Compressed Size:</span>
              <span className="font-semibold text-green-600">
                {formatFileSize(image.transformedSize)}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm pt-2 border-t border-gray-200 dark:border-gray-700">
              <span className="text-gray-600 dark:text-gray-400">Size Reduction:</span>
              <span className="font-semibold text-green-600">
                {((image.originalSize - image.transformedSize) / image.originalSize * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        )}
      </Link>
    </li>
  );
};
