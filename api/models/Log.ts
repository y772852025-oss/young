export interface Log {
  id: number
  operator_id: number
  operator_name: string
  operation_time: string
  module: string
  operation_type: string
  operation_content: string
  ip_address: string
  status: number
  created_at: string
}

export interface CreateLogDto {
  operator_id: number
  operator_name: string
  module: string
  operation_type: string
  operation_content: string
  ip_address: string
  status?: number
}
