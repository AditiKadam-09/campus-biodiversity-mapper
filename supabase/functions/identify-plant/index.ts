import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const formData = await req.formData();
    const imageFile = formData.get("image");
    if (!imageFile || !(imageFile instanceof File)) {
      return new Response(JSON.stringify({ error: "Missing 'image' file in form data." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const apiKey = Deno.env.get("PLANTNET_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Plant identification is not configured. Add a Pl@ntNet API key and try again, or enter the species manually." }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Forward the image to Pl@ntNet's identify endpoint (v2, all projects).
    const plantNetForm = new FormData();
    plantNetForm.append("images", imageFile, imageFile.name || "plant.jpg");

    const apiUrl = `https://my-api.plantnet.org/v2/identify/all?api-key=${encodeURIComponent(apiKey)}&nb-results=1`;

    const upstream = await fetch(apiUrl, {
      method: "POST",
      body: plantNetForm,
    });

    if (!upstream.ok) {
      const detail = await upstream.text();
      return new Response(JSON.stringify({ error: `Pl@ntNet request failed (${upstream.status}). ${detail}` }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await upstream.json();
    const results: Array<any> = data?.results ?? [];

    if (results.length === 0) {
      return new Response(JSON.stringify({ error: "No match found in this image. Try a clearer photo or enter the species manually." }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const best = results[0];
    const species = best.species ?? {};
    const commonName =
      species.commonNames && species.commonNames.length > 0
        ? species.commonNames[0]
        : species.scientificName ?? "Unknown";
    const scientificName = species.scientificName ?? "Unknown";
    const score = typeof best.score === "number" ? best.score : 0;

    return new Response(JSON.stringify({
      commonName,
      scientificName,
      confidence: score,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: `Server error: ${err instanceof Error ? err.message : String(err)}` }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
