// Copy only on an explicit tap. The shop URL never contains customer data.
export async function copyBillImage(file,clipboard,Item){
  if(file?.type!=='image/png')throw new TypeError('Expected a PNG bill');
  await clipboard.write([new Item({'image/png':file})]);
}

export function pageName(ref,index,count){
  const suffix=count>1?'-'+String(index+1).padStart(2,'0'):'';
  return ref+suffix+'.png';
}
