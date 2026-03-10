import os
from supabase import create_client, Client

# Use environment variables if available, otherwise fallback to the known keys for this project
SUPABASE_URL = os.getenv("SUPABASE_URL", "https://gnbbfjahjerzwggbohwd.supabase.co")
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "sb_publishable_sKlhx_GcttGGuJTLilpnTA_Q4vlLbky")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
