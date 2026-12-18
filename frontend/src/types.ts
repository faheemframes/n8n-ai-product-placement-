export interface PlacementRequest {
  product_image_url: string;
  scene_image_url: string;
  product_description: string;
  brand_name: string;
  mock_mode: boolean;
  scene_context_hint?: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface PlacementZone {
  zone: string;
  coordinates_hint: string;
  surface: string;
  suitability_score: number;
  rationale: string;
}

export interface SceneAnalysis {
  analysis_source: string;
  model_used: string;
  environment: string;
  lighting: {
    type: string;
    direction: string;
    color_temperature: string;
    intensity: string;
    shadow_quality: string;
  };
  camera_angle: string;
  composition: string;
  perspective: string;
  empty_placement_areas: PlacementZone[];
  visual_style: {
    mood: string;
    palette: string[];
    depth_of_field: string;
    grain_texture: string;
  };
}

export interface GeneratedPrompt {
  master_prompt: string;
  negative_prompt: string;
  preservation_checklist: Record<string, boolean>;
  lighting_integration_notes: string;
  perspective_placement_notes: string;
  camera_depth_notes: string;
  provider_variants: {
    generic: string;
    flux_kontext: string;
    openai_gpt_image: string;
  };
}

export interface EditingInstructions {
  target_zone: PlacementZone;
  placement_transform: {
    scale_relative_to_frame: string;
    rotation_deg: number;
    anchor_point: string;
    depth_layer: string;
  };
  mask_instructions: string;
  blending_steps: string[];
  qa_checklist: string[];
  provider: string;
  api_invocation_enabled: boolean;
  api_payload_preview: Record<string, unknown>;
}

export type ExecutionStatus =
  | 'validation_failed'
  | 'pending_image_edit'
  | 'completed'
  | 'image_edit_failed';

export interface PipelineResponse {
  execution_status: ExecutionStatus;
  status_message: string;
  mock_mode: boolean;
  pipeline_meta: {
    workflow_name: string;
    execution_id: string;
    timestamp: string;
    brand_name: string;
    stages_completed?: string[];
  };
  validation_errors?: ValidationError[];
  scene_analysis: SceneAnalysis | null;
  generated_prompt: GeneratedPrompt | null;
  editing_instructions: EditingInstructions | null;
  output_image_url: string | null;
}

export interface SamplePreset {
  id: string;
  label: string;
  tag: string;
  description: string;
  payload: PlacementRequest;
}
