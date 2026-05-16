import { useState } from "react";

export default function PhotoUpload({ files, setFiles, max = 8 }) {
  const [previews, setPreviews] = useState([]);

  const handle = (e) => {
    const picked = Array.from(e.target.files).slice(0, max);
    setFiles(picked);
    setPreviews(picked.map((f) => URL.createObjectURL(f)));
  };

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        multiple
        onChange={handle}
        className="block w-full text-sm"
      />
      <p className="text-xs text-gray-500 mt-1">
        Up to {max} photos. First photo becomes the main image.
      </p>
      <div className="grid grid-cols-4 gap-2 mt-3">
        {previews.map((src, i) => (
          <div key={i} className="relative h-20 rounded overflow-hidden border">
            <img src={src} alt="" className="w-full h-full object-cover" />
            {i === 0 && (
              <span className="absolute bottom-0 left-0 bg-primary text-white text-[10px] px-1">
                Main
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
