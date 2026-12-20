const clean = value => String(value ?? '').replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069\s]+/gu,' ').trim();

export function deliveryDetails(fields){
  const name=clean(fields.name);
  const phone=clean(fields.phone).replace(/[ ()-]/g,'').replace(/^(?:\+91|91|0)(?=\d{10}$)/,'');
  const address=clean(fields.address);
  const pincode=clean(fields.pincode);
  const invalid=[];
  if(!/\p{L}/u.test(name) || name.length>80) invalid.push('name');
  if(!/^[6-9]\d{9}$/.test(phone)) invalid.push('phone');
  if(address.length<6 || address.length>350 || !/\p{L}/u.test(address)) invalid.push('address');
  if(!/^[1-9]\d{5}$/.test(pincode)) invalid.push('pincode');
  return {invalid,customer:{name,phone,address,pincode}};
}
