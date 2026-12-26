"use client";
// /tutoriel/ : le mode d'emploi, à revoir depuis l'espace parent. Retour à l'espace parent à la fin.
import { useRouter } from "next/navigation";
import { Tutoriel } from "@/composants/Tutoriel";

export default function Page() {
  const router = useRouter();
  return <Tutoriel onFin={() => router.push("/parents/")} />;
}
