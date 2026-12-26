import org.omg.sysml.interactive.*;
import java.nio.file.*;
public class SysmlCheck { public static void main(String[] a) throws Exception {
 SysMLInteractive s=SysMLInteractive.getInstance(); s.loadLibrary(a[0]); int bad=0;
 for(int i=1;i<a.length;i++){ SysMLInteractiveResult r=s.process(Files.readString(Path.of(a[i])));
  String o=r.toString(); System.out.println("=== "+a[i]+" errors="+r.hasErrors()); if(r.hasErrors())bad++;
  for(var x: r.getSyntaxErrors()) System.out.println("  SYN "+x);
  for(var x: r.getSemanticErrors()) System.out.println("  SEM "+x);
  try{ for(var x: r.getWarnings()) System.out.println("  WARN "+x);}catch(Throwable t){}
  if(r.getException()!=null) System.out.println("  EXC "+r.getException()); }
 System.exit(bad);}}
