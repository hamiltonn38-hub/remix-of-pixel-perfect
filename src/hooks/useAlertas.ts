import { useQuery } from "@tanstack/react-query";
import { fetchAlertasMunicipio, type AlertasFetchResult } from "@/lib/mapbiomasAlertaApi";

export function useAlertasData(codigoIBGE: string | undefined) {
  return useQuery<AlertasFetchResult>({
    queryKey: ["mapbiomasAlertas", codigoIBGE],
    queryFn: async () => {
      if (!codigoIBGE) {
        return {
          alertas: [],
          origem: "base_auditada",
          dataConsulta: "11/10/2026",
          territoryId: null,
        };
      }
      return fetchAlertasMunicipio(codigoIBGE);
    },
    enabled: !!codigoIBGE,
    staleTime: 1000 * 60 * 30,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}
