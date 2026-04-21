importScripts("https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js");

async function loadPyodideAndPackages() {
  self.pyodide = await loadPyodide({
    indexURL: "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/",
  });
  // Setup the tracking mechanism
  await self.pyodide.runPythonAsync(`
import sys
import copy

__execution_history__ = []

def __trace_calls__(frame, event, arg):
    if event == 'line':
        # Filter out built-in names and track only user defined
        local_vars = frame.f_locals
        # Deep copy basics list, int, str, float, bool
        snap = {}
        for k, v in local_vars.items():
            if k.startswith("__"): continue
            if type(v) in (int, float, str, bool):
                snap[k] = v
            elif type(v) is list:
                # limited deep copy
                snap[k] = list(v)
        
        __execution_history__.append({
            "line": frame.f_lineno,
            "variables": snap
        })
    return __trace_calls__

def run_with_tracking(code: str):
    global __execution_history__
    __execution_history__ = []
    
    # We execute code in a fresh dictionary to simulate script globals 
    # but not pollute pyodide's actual globals
    exec_globals = {"__name__": "__main__"}
    
    sys.settrace(__trace_calls__)
    try:
        exec(code, exec_globals)
    except Exception as e:
        sys.settrace(None)
        return {"error": str(e), "history": __execution_history__}
    finally:
        sys.settrace(None)
        
    return {"error": None, "history": __execution_history__}
`);
}

let pyodideReadyPromise = loadPyodideAndPackages();

self.onmessage = async (event) => {
  const { code, id } = event.data;
  
  try {
    await pyodideReadyPromise;
    const runFunc = self.pyodide.globals.get("run_with_tracking");
    const resultProxy = runFunc(code);
    
    // Convert python dict/list to JS objects
    // Need to use toJs() to safely pass back to UI
    const resultObj = resultProxy.toJs({ dict_converter: Object.fromEntries });
    
    resultProxy.destroy(); // free memory
    
    self.postMessage({ id, result: resultObj, type: "success" });
  } catch (error) {
    self.postMessage({ id, error: error.message, type: "error" });
  }
};
