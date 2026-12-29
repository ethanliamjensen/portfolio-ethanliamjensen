import profilePhoto from "../assets/foto-perfil.png";
import quizImage from "../assets/quiz-biblico-real.png";
import { publicUrl } from "./portfolio";

/** Imagens empacotadas no build, referenciadas no JSON como "asset:<chave>". */
const ASSET_MAP: Record<string, string> = {
  profile: profilePhoto,
  photo: profilePhoto,
  quiz: quizImage,
};

/** Resolve "asset:...", data URLs, URLs absolutas e caminhos relativos do public/. */
export function resolveImage(src?: string): string {
  if (!src) return "";
  if (src.startsWith("asset:")) {
    return ASSET_MAP[src.slice(6)] ?? profilePhoto;
  }
  return publicUrl(src);
}
