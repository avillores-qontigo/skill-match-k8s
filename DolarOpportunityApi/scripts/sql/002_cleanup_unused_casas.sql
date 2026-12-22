-- Borra filas de casas que ya no forman parte de la estrategia (solo blue, oficial y bolsa).
DELETE FROM opportunities
WHERE lower(casa) NOT IN ('blue', 'oficial', 'bolsa');
