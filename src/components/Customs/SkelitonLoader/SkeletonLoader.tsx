import React from 'react';
import './SkeletonLoader.scss';
interface Props {
  customClassName?: String;
  width?: String | Number;
  height?: String | Number;
  borderRadius?: String;
  margin?: String;
}
const SkeletonLoader: React.FC<Props> = ({ customClassName = "", width = '100%', height = '20px', borderRadius = '4px', margin = "0px 0px" }: any) => {
  return (
    <React.Fragment>
      <div className={`single-skeleton-loader ${customClassName}`} style={{ width, height, borderRadius, margin }}></div>
    </React.Fragment>
  )
}

export default SkeletonLoader;
