from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):
  super().__init__(*args,directory=str(Path(__file__).parent/'preview'),**kwargs)
 def translate_path(self,path):
  p=super().translate_path(path)
  return p+'.html' if Path(p+'.html').is_file() else p
if __name__=='__main__':
 import sys
 port = int(sys.argv[1]) if len(sys.argv)>1 else 8088
 server = ThreadingHTTPServer(('127.0.0.1',port),Handler)
 print(f'Local preview at http://127.0.0.1:{port}/', flush=True)
 server.serve_forever()
