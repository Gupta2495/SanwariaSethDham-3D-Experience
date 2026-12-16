# Original multi-scale stone and lawn shading
if k in ('sand','stone','boss','rib','trim','arch','garden','dry','leaf','terrace','tile','link','canopy','olive','juniper','plinth'):
 nodes=m.node_tree.nodes;wire=m.node_tree.links.new
 grassmat=k in ('garden','dry','leaf','olive','juniper','canopy')
 noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=1.16 if grassmat else 3.25;noise.inputs['Detail'].default_value=6.5;noise.inputs['Roughness'].default_value=.72
 coord=nodes.new('ShaderNodeTexCoord')
 wire(coord.outputs['Object'],noise.inputs['Vector'])
 ramp=nodes.new('ShaderNodeValToRGB')
 for el,u,v in zip(ramp.color_ramp.elements,[.22,.78],[.51 if grassmat else .74,1.33 if grassmat else 1.18]):
  el.position=u;el.color=(*[i*v for i in rgb],1)
 wire(noise.outputs['Fac'],ramp.inputs[0]);wire(ramp.outputs[0],p['Base Color'])
 bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.32;bump.inputs['Distance'].default_value=.085 if grassmat else .024
 wire(noise.outputs['Fac'],bump.inputs['Height']);wire(bump.outputs[0],p['Normal'])
