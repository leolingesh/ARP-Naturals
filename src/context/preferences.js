import {createContext,useContext} from 'react';

export const Preferences=createContext(null);
export const usePreferences=()=>useContext(Preferences);
