import {createContext,useContext} from 'react';
export const Catalog=createContext(null);
export const useCatalog=()=>useContext(Catalog);
