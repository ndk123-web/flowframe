import { Ast } from '../contracts/ast';
import graphBuilder, { FlowFrameGraphOutput } from '../flowGraphBuilder/graphBuilder';

class InterpreterFlow {
  ast: Ast[] = [];

  constructor(ast: Ast[]) {
    this.ast = ast;
  }

  run(): FlowFrameGraphOutput {
    const graphOutput = graphBuilder(this.ast);

    return graphOutput;
  }
}

export default InterpreterFlow;
