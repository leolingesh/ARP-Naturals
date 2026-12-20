import {DEFAULT_FALLBACK_IMAGE} from '../config/images';
export function photoLabel(src,t){
  if(src===DEFAULT_FALLBACK_IMAGE)return t('Placeholder','மாதிரிப் படம்');
  return src.includes('/styled/')?t('AI illustration','செயற்கை நுண்ணறிவுப் படம்'):t('Product photo','தயாரிப்புப் படம்');
}

