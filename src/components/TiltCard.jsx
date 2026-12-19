import React,{forwardRef} from 'react';

const TiltCard=forwardRef(function TiltCard({as:Tag='article',className='',children,...props},ref){
  return <Tag ref={ref} className={`tilt-card ${className}`.trim()} {...props}>{children}</Tag>;
});
export default TiltCard;
