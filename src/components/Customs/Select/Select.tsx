// Select.tsx
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./Select.scss";

export interface SelectItem {
  key?: string | number;
  value: any;
  label?: string;
}

export interface SelectProps {
  maxHeight?: string | number;
  style?: React.CSSProperties;
  readOnly?: boolean;

  items?: SelectItem[];
  value?: any;
  onChange?: (value: any) => void;

  showSearch?: boolean;
  children: React.ReactNode;

  className?: string;
  contentClassName?: string;
}

const Select: React.FC<SelectProps> = ({
  items = [],
  value,
  onChange,
  maxHeight = 260,
  style,
  readOnly,
  showSearch = false,
  children,
  className,
  contentClassName,
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [position, setPosition] = useState<"top" | "bottom">("bottom");
  const [coords, setCoords] = useState<{ top: number; left: number; width: number } | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        // If click inside dropdown portal, ignore it (we check dropdownRef via document)
        const dropdownEl = dropdownRef.current;
        if (dropdownEl && dropdownEl.contains(e.target as Node)) return;
        setOpen(false);
        setSearch("");
      }
    };

    window.addEventListener("mousedown", handleClick);
    return () => window.removeEventListener("mousedown", handleClick);
  }, []);

  // compute position and coords for portal when open
  const computePosition = () => {
    const wrap = wrapperRef.current;
    // const dd = dropdownRef.current;
    if (!wrap) return;

    const rect = wrap.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    const preferTop = spaceBelow < 200 && spaceAbove > spaceBelow;
    setPosition(preferTop ? "top" : "bottom");

    const width = rect.width;
    // left aligned with wrapper's left edge
    const left = rect.left + window.scrollX;
    let top = rect.bottom + window.scrollY + 8; // default bottom
    if (preferTop) {
      top = rect.top + window.scrollY - /*dropdown height fallback*/ 8;
    }

    setCoords({ top, left, width });
  };

  useEffect(() => {
    if (open) {
      computePosition();

      const onResize = () => computePosition();
      const onScroll = () => computePosition();

      window.addEventListener("resize", onResize, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });

      return () => {
        window.removeEventListener("resize", onResize);
        window.removeEventListener("scroll", onScroll);
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Reposition on items/search/value changes too
  useEffect(() => {
    if (open) {
      computePosition();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, items.length]);

  const filteredItems = items.filter((item) =>
    (item.label || String(item.value)).toLowerCase().includes(search.toLowerCase()) ||
    (String(item?.key)).toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (val: any) => {
    onChange && onChange(val);
    setOpen(false);
    setSearch("");
  };

  // Dropdown element to portal
  const dropdownElement = coords ? (
    <div
      ref={dropdownRef}
      className={`select-dropdown ${open ? "open" : ""} ${position}`}
      style={{
        position: "absolute",
        top: position === "bottom" ? coords.top : undefined,
        bottom: position === "top" ? window.innerHeight - coords.top + window.scrollY : undefined,
        left: coords.left,
        minWidth: coords.width,
        width: coords.width,
        maxHeight,
        zIndex: 2147483647, // extremely high z-index to float above everything
      } as React.CSSProperties}
    >
      {showSearch && (
        <div className="select-search">
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      <div className={`select-content ${contentClassName || ""}`}>
        {filteredItems.length === 0 && <div className="select-item empty">No options</div>}

        {filteredItems?.map((item) => {
          // console.log({ value });
          
          return (
          <div
            key={item.key ?? item.value}
            className={`select-item ${String(value)?.toLowerCase() === String(item?.value)?.toLowerCase() ? "active" : ""}`}
              onClick={() => handleSelect(item.value)}
              style={{textTransform: 'capitalize'}}
          >
            {item.label}
          </div>
        )})}
      </div>
    </div>
  ) : null;

  return (
    <div
      className={`select-wrapper ${className || ""}`}
      ref={wrapperRef}
      style={{
        ...style, 
        pointerEvents: readOnly ? 'none' : 'auto',
      }}
      onClick={(e: any) => e.stopPropagation()}
    >
      {/* Trigger */}
      <div
        className="select-trigger"
        onClick={() => {
          setOpen((o) => {
            const next = !o;
            if (next) {
              // compute immediately when opening
              setTimeout(() => computePosition(), 0);
            }
            return next;
          });
        }}
      >
        {children}
      </div>

      {open && typeof document !== "undefined"
        ? createPortal(dropdownElement, document.body)
        : null}
    </div>
  );
};

export default Select;

// // old
// import React, { useEffect, useRef, useState } from "react";
// import "./Select.scss";

// export interface SelectItem {
//     key?: string | number;
//     value: any;
//     label?: string;
// }

// export interface SelectProps {
//     maxHeight?: string | number;
//     style?: React.CSSProperties;

//     items?: SelectItem[];
//     value?: any;
//     onChange: (value: any) => void;

//     showSearch?: boolean;
//     children: React.ReactNode;

//     className?: string;
//     contentClassName?: string;
// }

// const Select: React.FC<SelectProps> = ({
//     items = [],
//     value,
//     onChange,
//     maxHeight = 260,
//     style,
//     showSearch = true,
//     children,
//     className,
//     contentClassName
// }) => {
//     const [open, setOpen] = useState(false);
//     const [search, setSearch] = useState("");
//     const [position, setPosition] = useState<"top" | "bottom">("bottom");

//     const wrapperRef = useRef<HTMLDivElement>(null);
//     const dropdownRef = useRef<HTMLDivElement>(null);

//     // Handle click outside
//     useEffect(() => {
//         const handleClick = (e: MouseEvent) => {
//             if (
//                 wrapperRef.current &&
//                 !wrapperRef.current.contains(e.target as Node)
//             ) {
//                 setOpen(false);
//             }
//         };

//         window.addEventListener("mousedown", handleClick);
//         return () => window.removeEventListener("mousedown", handleClick);
//     }, []);

//     // Auto decide top/bottom position
//     useEffect(() => {
//         if (open && wrapperRef.current && dropdownRef.current) {
//             const rect = wrapperRef.current.getBoundingClientRect();
//             const spaceBelow = window.innerHeight - rect.bottom;
//             const spaceAbove = rect.top;

//             if (spaceBelow < 200 && spaceAbove > spaceBelow) {
//                 setPosition("top");
//             } else {
//                 setPosition("bottom");
//             }
//         }
//     }, [open]);

//     const filteredItems = items.filter((item) =>
//         item.label?.toLowerCase().includes(search.toLowerCase())
//     );

//     const handleSelect = (val: any) => {
//         onChange(val);
//         setOpen(false);
//     };

//     return (
//         <div
//             className={`select-wrapper ${className || ""}`}
//             ref={wrapperRef}
//             style={style}
//         >
//             {/* Trigger */}
//             <div className="select-trigger" onClick={() => setOpen((o) => !o)}>
//                 {children}
//             </div>

//             {/* Dropdown */}
//             <div
//                 ref={dropdownRef}
//                 className={`select-dropdown ${open ? "open" : ""} ${position}`}
//                 style={{ maxHeight }}
//             >
//                 {/* Search */}
//                 {
//                     showSearch && (
//                         <div className="select-search">
//                             <input
//                                 type="text"
//                                 placeholder="Search..."
//                                 value={search}
//                                 onChange={(e) => setSearch(e.target.value)}
//                             />
//                         </div>

//                     )
//                 }

//                 {/* Items */}
//                 <div className={`select-content ${contentClassName || ""}`}>
//                     {filteredItems.length === 0 && (
//                         <div className="select-item empty">No options</div>
//                     )}

//                     {filteredItems.map((item) => (
//                         <div
//                             key={item.key || item.value}
//                             className={`select-item ${
//                                 value === item.value ? "active" : ""
//                             }`}
//                             onClick={() => handleSelect(item.value)}
//                         >
//                             {item.label}
//                         </div>
//                     ))}
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default Select;
