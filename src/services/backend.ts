import { Terminal } from '../types';

export const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxALoRVfzvwz6Gfl5xhfvshRGMs3f6E7DGamtXYCIZ0x-d8oynUiNd42JsDcuGrrPMhaw/exec"; 

export const findValue = (obj: any, possibleKeys: string[]): any => {
  if (!obj || typeof obj !== 'object') return null;
  const objKeys = Object.keys(obj);
  for (const key of possibleKeys) {
    const normalizedTarget = key.toUpperCase().trim();
    const foundKey = objKeys.find(k => k.toUpperCase().trim() === normalizedTarget);
    if (foundKey !== undefined) return obj[foundKey];
  }
  return null;
};

const safeParseFloat = (value: any, defaultValue: number): number => {
  if (value === null || value === undefined || value === "") return defaultValue;
  const str = value.toString().replace(',', '.');
  const parsed = parseFloat(str);
  return isNaN(parsed) ? defaultValue : parsed;
};

export const fetchTerminalsFromSheet = async (): Promise<Terminal[]> => {
  try {
    const response = await fetch(`${GOOGLE_SCRIPT_URL}?type=terminais&nocache=${Date.now()}`);
    const data = await response.json();
    
    if (data.error || !Array.isArray(data)) {
      console.warn("Backend retornou erro ou formato inválido para terminais:", data.error);
      return [];
    }
    
    return data.map((row: any) => {
      const lat = safeParseFloat(findValue(row, ['LATITUDE', 'LAT', 'COORD_X', 'ENTRADA']), 0);
      const lng = safeParseFloat(findValue(row, ['LONGITUDE', 'LONG', 'LNG', 'COORD_Y', 'SAIDA']), 0);
      
      return {
        id: (findValue(row, ['ID', 'ID_TERMINAL', 'CODIGO']) || Math.random().toString(36).substr(2, 9)).toString(),
        name: (findValue(row, ['TERMINAL', 'NOME', 'NOME COMERCIAL', 'DESCRICAO']) || 'Terminal sem nome').toString(),
        city: (findValue(row, ['CIDADE', 'MUNICIPIO']) || '').toString(),
        address: (findValue(row, ['ENDEREÇO', 'ENDERECO', 'LOGRADOURO']) || '').toString(),
        cnpj: (findValue(row, ['CNPJ']) || '').toString(),
        lat: lat,
        lng: lng,
        radius: safeParseFloat(findValue(row, ['RAIO', 'GEOFENCE']), 0.1),
        capacity: safeParseFloat(findValue(row, ['CAPACIDADE', 'VAGAS']), 100)
      };
    }).filter(t => t.lat !== 0);
  } catch (e) {
    console.error("Erro ao carregar terminais:", e);
    return [];
  }
};

export const fetchRequestsFromSheet = async (): Promise<any[]> => {
  try {
    const response = await fetch(`${GOOGLE_SCRIPT_URL}?type=solicitacoes&nocache=${Date.now()}`);
    const data = await response.json();
    if (data.error || !Array.isArray(data)) return [];
    return data;
  } catch (e) {
    return [];
  }
};

export const fetchCOFromSheet = async (): Promise<any[]> => {
  try {
    const response = await fetch(`${GOOGLE_SCRIPT_URL}?type=co&nocache=${Date.now()}`);
    const data = await response.json();
    if (data.error || !Array.isArray(data)) return [];
    return data;
  } catch (e) {
    return [];
  }
};

export const sendSheetPost = async (type: string, payload: any): Promise<{status: string, message: string}> => {
  try {
    const response = await fetch(`${GOOGLE_SCRIPT_URL}?type=${type}`, {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    });
    return await response.json();
  } catch (e) {
    return { status: "error", message: "O backend ainda não suporta salvamento (doPost não detectado)" };
  }
};
