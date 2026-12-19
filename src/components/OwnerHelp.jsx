import {Languages} from 'lucide-react';

export default function OwnerHelp({language:{ta,change}}){
  return <div className="owner-help">
    <button type="button" onClick={change}><Languages size={19}/>{ta?'English':'தமிழ்'}</button>
  </div>;
}
