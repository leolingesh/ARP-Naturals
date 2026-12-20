// The OS share sheet must receive files only. No contact details in captions or links.
export function billPayload(files){
  return {files};
}

export function pageName(ref,index,count){
  const suffix=count>1?'-'+String(index+1).padStart(2,'0'):'';
  return ref+suffix+'.png';
}
