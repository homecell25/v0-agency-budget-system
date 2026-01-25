-- Create empresas table
CREATE TABLE IF NOT EXISTS empresas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL,
  data_criacao TIMESTAMPTZ DEFAULT NOW()
);

-- Create orcamentos table
CREATE TABLE IF NOT EXISTS orcamentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id UUID NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  descricao TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('video', 'foto', 'acompanhamento', 'deslocamento')),
  valor DECIMAL(10, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDENTE' CHECK (status IN ('PENDENTE', 'ACEITO')),
  data_criacao TIMESTAMPTZ DEFAULT NOW(),
  data_aceite TIMESTAMPTZ,
  observacao_cliente TEXT
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_empresas_token ON empresas(LOWER(token));
CREATE INDEX IF NOT EXISTS idx_orcamentos_empresa_id ON orcamentos(empresa_id);
CREATE INDEX IF NOT EXISTS idx_orcamentos_status ON orcamentos(status);

-- Disable RLS since we use token-based access (not user auth)
ALTER TABLE empresas DISABLE ROW LEVEL SECURITY;
ALTER TABLE orcamentos DISABLE ROW LEVEL SECURITY;
