import { BuilderNode } from '../types';

export interface ValidationRule {
  id: string;
  validate: (node: BuilderNode) => ValidationResult;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export class ValidationPipeline {
  private rules: ValidationRule[] = [];

  public addRule(rule: ValidationRule) {
    this.rules.push(rule);
  }

  public validate(node: BuilderNode): ValidationResult {
    const errors: string[] = [];
    
    for (const rule of this.rules) {
      const result = rule.validate(node);
      if (!result.isValid) {
        errors.push(...result.errors);
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}
