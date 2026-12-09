import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify user is authenticated
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Research is a paid tool for blog admins only
    if (user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get request body (the model is fixed server-side)
    const { query } = await req.json();
    const model = 'llama-3.1-sonar-large-128k-online';
    
    if (!query || typeof query !== 'string' || query.length > 2000) {
      return Response.json({ error: 'Query is required' }, { status: 400 });
    }

    // Call Perplexity API
    const perplexityApiKey = Deno.env.get('PERPLEXITY_API_KEY');
    
    if (!perplexityApiKey) {
      return Response.json({ error: 'Perplexity API key not configured' }, { status: 500 });
    }

    const response = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${perplexityApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: 'system',
            content: 'You are a helpful research assistant. Provide detailed, accurate, and well-sourced information. Include relevant citations and sources when available.'
          },
          {
            role: 'user',
            content: query
          }
        ],
        temperature: 0.2,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Perplexity API error:', errorText);
      return Response.json({ 
        error: 'Failed to get research from Perplexity'
      }, { status: 502 });
    }

    const data = await response.json();
    
    return Response.json({
      success: true,
      query: query,
      response: data.choices[0]?.message?.content || '',
      model: model,
      citations: data.citations || [],
      usage: data.usage || {}
    });

  } catch (error) {
    console.error('Error in perplexityResearch:', error);
    return Response.json({ 
      error: 'Internal server error'
    }, { status: 500 });
  }
});