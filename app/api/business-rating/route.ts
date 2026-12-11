import {businessRating} from "../../lib/businessRating";
export const dynamic="force-dynamic";
export async function GET(){return Response.json(await businessRating(),{headers:{"Cache-Control":"public, max-age=60","X-Robots-Tag":"noindex"}})}
