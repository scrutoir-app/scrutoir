// Tous les programmes : texte seul, aucun graphique, du plus récent au plus ancien.
import React, { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { C, F, T, tnum, RADIUS } from "../../theme";
import type { Nav } from "../../nav";
import { ordonnerProgrammes, rubriqueVisible } from "../../presidentielle/logique";
import { useIndexPresidentielle } from "../../presidentielle/donnees";
import { dateProgramme, ligneProgramme, nombre, titreListe } from "../../presidentielle/libelles";
import { Entree, Kicker, Pression } from "../../components/presidentielle/primitives";
import { FeuilleMethode } from "../../components/presidentielle/FeuilleMethode";
import { track } from "../../analytics";
import { Chargement, LienMethode, MARGE, useRenvoiAccueil } from "./commun";

export function HubScreen({ nav }: { nav: Nav }) {
  const index = useIndexPresidentielle();
  const [methode, setMethode] = useState(false);
  useRenvoiAccueil(!!index && !rubriqueVisible(index), nav);
  if (!index || !rubriqueVisible(index)) return <Chargement />;
  const programmes = ordonnerProgrammes(index.programmes);
  const ouvrirMethode = () => {
    track("methode_open", "", "hub");
    setMethode(true);
  };
  return (
    <>
      <ScrollView contentContainerStyle={{ paddingHorizontal: MARGE, paddingTop: 16, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        <Entree cle="hub" gap={12}>
          <View style={{ gap: 6 }}>
            <Text accessibilityRole="header" style={[T.title, { color: C.text }]}>Présidentielle 2027</Text>
            <Text style={[T.small, { fontFamily: F.semibold, color: C.textMuted, lineHeight: 18 }]}>
              Les programmes dans l’ordre de leur sortie, le plus récent en haut. Chaque mesure face aux votes du groupe du même parti à l’Assemblée, quand il en a un.
            </Text>
            <LienMethode onPress={ouvrirMethode} />
          </View>
          <Kicker>{titreListe(programmes)} · {nombre(programmes.length)}</Kicker>
          {programmes.map((p) => (
            <Pression
              key={p.id}
              onPress={() => nav.push({ name: "programme", programme: p.id })}
              accessibilityRole="button"
              accessibilityLabel={`${p.parti}, ${dateProgramme(p).toLowerCase()}. ${ligneProgramme(p)}`}
              style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 14, backgroundColor: C.surface, borderRadius: RADIUS.md }}
            >
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <Kicker style={tnum}>{dateProgramme(p)}</Kicker>
                <Text style={[T.callout, { fontFamily: F.extra, color: C.text }]}>{p.parti}</Text>
                <Text style={[T.small, tnum, { fontFamily: F.semibold, color: C.textMuted, lineHeight: 18 }]}>{ligneProgramme(p)}</Text>
              </View>
              <Feather name="chevron-right" size={18} color={C.textFaint} />
            </Pression>
          ))}
          <View style={{ padding: 14, borderWidth: 1.5, borderStyle: "dashed", borderColor: C.borderStrong, borderRadius: RADIUS.md }}>
            <Text style={[T.small, { fontFamily: F.semibold, color: C.textMuted, lineHeight: 18 }]}>
              Le prochain programme publié s’ajoute en haut de la liste, passé au même crible.
            </Text>
          </View>
          <Text style={[T.micro, { color: C.textFaint, lineHeight: 15 }]}>
            Un parti qui n’a aucun élu à l’Assemblée n’a aucun vote à confronter : chaque mesure dit « Pas de vote. Pas de verdict. », avec les scrutins trouvés.
          </Text>
        </Entree>
      </ScrollView>
      <FeuilleMethode visible={methode} onClose={() => setMethode(false)} chiffres={null} base={programmes[0]?.base ?? null} />
    </>
  );
}
